import { Agreement, agreements } from '../Agreement';
import { AgreementEnding, breakOff, endAgreement, lengthOf } from '../agreeing';
import AgreementEnded from '../Rules/AgreementEnded';
import AgreementEnds from '../Rules/AgreementEnds';
import AgreementLength from '../Rules/AgreementLength';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Deal from '@civ-clone/core-deal/Deal';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { SaveGame } from '@civ-clone/core-save-game/SaveGame';
import Term from '@civ-clone/core-deal/Term';
import TermRuns from '../Rules/TermRuns';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { brokenAgreements } from '../BrokenAgreement';
import Normal from '@civ-clone/core-rule/Priorities/Normal';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { expect } from 'chai';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import register from '../registerRules';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class Greek extends Civilization {}
class English extends Civilization {}
class Roman extends Civilization {}

// Something given each turn, and something given once.
class FavourTerm extends Term {
  runs(): boolean {
    return true;
  }
}
class OnceTerm extends Term {}

const newGame = () => {
  const game = new Game(),
    given: string[] = [],
    ended: AgreementEnding[] = [],
    // Who can't give this turn.
    empty = new Set<Player>();

  registerClasses(game);
  game.classes.register(FavourTerm, Greek, English, Roman);
  game.engine.registerPlugins({ '@civ-clone/core-save-game': 'test' });
  register(game);
  game.rules.register(
    new TermRuns(
      new Effect((term: Term): boolean => {
        if (empty.has(term.from())) {
          return false;
        }

        given.push(term.from().id());

        return true;
      })
    ),
    new AgreementEnded(
      new Effect((agreement: Agreement, ending: AgreementEnding): void => {
        ended.push(ending);
      })
    )
  );

  return { empty, ended, game, given };
};

const setUp = (length: number | null = null) => {
  const made = newGame(),
    { game, given } = made,
    players = [Greek, English, Roman].map((Nation) => {
      const player = new Player(game.rules);

      player.setCivilization(new Nation());
      game.players.register(player);

      return player;
    }),
    [a, b, c] = players;

  if (length !== null) {
    game.rules.register(new AgreementLength(new Effect((): number => length)));
  }

  return {
    ...made,
    a,
    b,
    c,
    agree: async (...terms: Term[]): Promise<Agreement> => {
      await carryOut(new Deal(a, b, ...terms), game.rules);

      const all = game.extension(agreements).entries();

      return all[all.length - 1];
    },
    inForce: () => game.extension(agreements).entries(),
    times: (player: Player) => given.filter((id) => id === player.id()).length,
    turns: (player: Player, count: number = 1) => {
      for (let turn = 0; turn < count; turn++) {
        game.rules.process(TurnStart, player);
      }
    },
  };
};

describe('agreements', (): void => {
  it('are made of what runs over time on a deal, and of nothing else', async (): Promise<void> => {
    const { a, agree, b, game, inForce } = setUp(),
      favour = new FavourTerm(a, b);

    await carryOut(new Deal(a, b, new OnceTerm(a, b)), game.rules);
    expect(inForce()).eql([]);

    expect((await agree(new OnceTerm(b, a), favour)).terms()).eql([favour]);
  });

  it('are given at the start of each of the giver’s turns, 30 times, and end with the last', async (): Promise<void> => {
    const { a, agree, b, ended, game, inForce, times, turns } = setUp(),
      agreement = await agree(new FavourTerm(a, b));

    // Nothing as it is made, nor on the other player's turns.
    turns(b, 40);
    expect(times(a)).equal(0);

    turns(a, 29);
    expect(times(a)).equal(29);
    expect(agreement.left(a)).equal(1);
    expect(inForce()).eql([agreement]);

    turns(a, 5);
    expect(times(a)).equal(30);
    expect(inForce()).eql([]);
    expect(ended).eql([{ brokenBy: null, reason: 'done' }]);
    expect(game.extension(brokenAgreements).entries()).eql([]);
  });

  it('run for as long as a rule says, whichever was registered first', (): void => {
    const game = new Game(),
      [a, b] = [1, 2].map(() => new Player(game.rules)),
      deal = new Deal(a, b, new FavourTerm(a, b));

    game.rules.register(new AgreementLength(new Effect((): number => 10)));
    register(game);
    expect(lengthOf(game, deal)).equal(10);
    expect(lengthOf(setUp().game, deal)).equal(30);
    // The last rule to say has its way.
    game.rules.register(new AgreementLength(new Effect((): number => 20)));
    expect(lengthOf(game, deal)).equal(20);
  });

  it('run after everything else at the start of a turn, so this turn’s income can pay', async (): Promise<void> => {
    const { a, agree, b, empty, game, times, turns } = setUp();

    await agree(new FavourTerm(a, b));
    empty.add(a);
    game.rules.register(
      new TurnStart(
        new Normal(),
        new Effect((player: Player): void => {
          empty.delete(player);
        })
      )
    );
    turns(a);
    expect(times(a)).equal(1);
  });

  it('end for the reason somebody is to blame for, whichever rule came first', async (): Promise<void> => {
    const { a, agree, b, ended, game, turns } = setUp(),
      endings: (AgreementEnding | null)[] = [
        null,
        { brokenBy: null, reason: 'nobody' },
        { brokenBy: b, reason: 'somebody' },
      ];

    await agree(new FavourTerm(a, b));
    game.rules.register(
      ...endings.map((ending) => new AgreementEnds(new Effect(() => ending)))
    );
    turns(a);
    expect(ended).eql([endings[2]]);
  });

  it('aren’t run once one before them has ended them', async (): Promise<void> => {
    const { a, agree, b, ended, game, inForce, turns } = setUp();

    await agree(new FavourTerm(a, b));

    const second = await agree(new FavourTerm(a, b));

    game.rules.register(
      new TermRuns(
        new Effect((term: Term, agreement: Agreement): boolean => {
          if (agreement !== second) {
            endAgreement(game, second, { brokenBy: null, reason: 'other' });
          }

          return true;
        })
      )
    );
    turns(a);
    expect(inForce()).not.include(second);
    expect(second.left(a)).equal(30);
    expect(ended).eql([{ brokenBy: null, reason: 'other' }]);
  });

  it('count each giver’s turns apart, and end when both are done', async (): Promise<void> => {
    const { a, agree, b, inForce, times, turns } = setUp(3),
      agreement = await agree(new FavourTerm(a, b), new FavourTerm(b, a));

    turns(a, 5);
    expect([times(a), times(b)]).eql([3, 0]);
    expect(agreement.running().map((term) => term.from())).eql([b]);
    expect(inForce()).eql([agreement]);

    turns(b, 5);
    expect([times(a), times(b)]).eql([3, 3]);
    expect(inForce()).eql([]);
  });

  it('are broken by a giver who can’t give, and the other gives nothing more', async (): Promise<void> => {
    const { a, agree, b, empty, ended, game, inForce, times, turns } = setUp();

    await agree(new FavourTerm(a, b), new FavourTerm(b, a));
    turns(a, 2);
    empty.add(a);
    turns(a);
    turns(b, 3);

    expect([times(a), times(b)]).eql([2, 0]);
    expect(inForce()).eql([]);
    expect(ended).eql([{ brokenBy: a, reason: 'not-given' }]);

    const [broken] = game.extension(brokenAgreements).brokenBy(a, b);

    expect([broken.by(), broken.with(), broken.reason()]).eql([
      a,
      b,
      'not-given',
    ]);
    expect(game.extension(brokenAgreements).brokenBy(b)).eql([]);
  });

  it('can be broken off by either player, and by nobody else', async (): Promise<void> => {
    const { a, agree, b, c, game, inForce } = setUp(),
      agreement = await agree(new FavourTerm(a, b));

    expect(() => breakOff(game, agreement, c)).throw(TypeError);
    expect(inForce()).eql([agreement]);

    breakOff(game, agreement, b);
    expect(inForce()).eql([]);
    expect(game.extension(brokenAgreements).brokenBy(b, a).length).equal(1);
    expect(game.extension(brokenAgreements).brokenBy(b, c)).eql([]);
  });

  it('end once, however often they are ended', async (): Promise<void> => {
    const { a, agree, b, ended, game } = setUp(),
      agreement = await agree(new FavourTerm(a, b));

    breakOff(game, agreement, a);
    endAgreement(game, agreement, { brokenBy: b, reason: 'war' });

    expect(ended.length).equal(1);
    expect(game.extension(brokenAgreements).entries().length).equal(1);
  });

  it('end when either player is defeated, with nobody to blame, and others stay', async (): Promise<void> => {
    const { a, agree, b, c, ended, game, inForce } = setUp();

    await agree(new FavourTerm(a, b));

    const other = new Agreement(a, c, [new FavourTerm(a, c)], 30, 1);

    game.extension(agreements).register(other);
    game.rules.process(Defeated, b, a);

    expect(inForce()).eql([other]);
    expect(ended).eql([{ brokenBy: null, reason: 'defeated' }]);
  });

  it('are checked newest first, before anything is given', async (): Promise<void> => {
    const { a, agree, b, game, inForce, times, turns } = setUp(),
      oldest = await agree(new FavourTerm(a, b));

    await agree(new FavourTerm(a, b));
    await agree(new FavourTerm(a, b));

    // One is all that can be kept.
    game.rules.register(
      new AgreementEnds(
        new Effect((): AgreementEnding | null =>
          inForce().length > 1 ? { brokenBy: null, reason: 'too-many' } : null
        )
      )
    );
    turns(a);

    expect(inForce()).eql([oldest]);
    expect(times(a)).equal(1);
  });

  it('refuse a term that doesn’t run, isn’t between the two, or a length that isn’t whole turns', (): void => {
    const { a, b, c } = setUp();

    [
      () => new Agreement(a, b, [new OnceTerm(a, b)], 30, 1),
      () => new Agreement(a, b, [new FavourTerm(a, c)], 30, 1),
      () => new Agreement(a, b, [], 30, 1),
      () => new Agreement(a, a, [new FavourTerm(a, b)], 30, 1),
      () => new Agreement(a, b, [new FavourTerm(a, b)], 0, 1),
      () => new Agreement(a, b, [new FavourTerm(a, b)], 1.5, 1),
    ].forEach((make) => expect(make).throw(TypeError));
  });

  it('are saved part-way, and run for what was left, with who broke what', async (): Promise<void> => {
    const { a, agree, b, game, turns } = setUp(5);

    await agree(new FavourTerm(a, b), new FavourTerm(b, a));
    turns(a, 2);
    turns(b, 1);
    breakOff(game, await agree(new FavourTerm(a, b)), a);

    const file = JSON.parse(JSON.stringify(save(game))) as SaveGame,
      loaded = newGame();

    hydrate(file, loaded.game);

    const [agreement, ...rest] = loaded.game.extension(agreements).entries(),
      [from, to] = agreement.players();

    expect(rest).eql([]);
    expect(agreement).instanceof(Agreement);
    expect([agreement.left(from), agreement.left(to)]).eql([3, 4]);
    expect([from.id(), to.id()]).eql([a.id(), b.id()]);
    expect(
      loaded.game.extension(brokenAgreements).brokenBy(from, to).length
    ).equal(1);

    for (let turn = 0; turn < 10; turn++) {
      loaded.game.rules.process(TurnStart, from);
      loaded.game.rules.process(TurnStart, to);
    }

    expect(loaded.given.length).equal(7);
    expect(loaded.game.extension(agreements).entries()).eql([]);
  });
});
