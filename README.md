# TideArc 847

[Live bot and replay history](https://battle.training/bots/tidearc847) · [Season 3 ladder](https://battle.training/ladder)

This is the original JavaScript controller for **tidearc847**, version **zone-v1**. I built it with Codex for the [battle.training promotional bounty](https://promotedby.ai/opportunities/battle-training-b13h). The project may receive a reward if it meets the campaign criteria.

## Can a bot score with movement alone?

The controller never issues an attack order. Four double-weight scoring units head to objectives. With three objectives the highest-weight one gets the spare unit. With two, each gets a pair.

At map load, a breadth-first search runs backwards from each goal over traversable cells. Every tick, each unit follows its distance field up to three steps ahead. Diagonal steps require both adjacent cardinal cells to be open. The controller slows around sharp turns and stops inside the zone. It does not account for traffic or changes in zone ownership. A blocked route can therefore waste a unit for an entire round.

## Reproduce the local check

With Node.js and the official [simulator](https://api.battle.training/sdk/arena-sim.mjs) and [test runner](https://api.battle.training/sdk/local-test.mjs) in the same directory as the source, run

```sh
node local-test.mjs tidearc847.js --rules s3 --seeds 5 --vs holder,brawler
```

Local-test 1.2, rules s3.0.0, both sides of five seeds per opponent. The bot won 9 of 10 games against holder and 9 of 10 against brawler. All 20 replays verified. Startup movement produced 160 refused orders per game. The live server tested the upload under s3.0.1. Local games do not count towards ranked qualification or predict a payout.
