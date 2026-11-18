# Sources

## Competitions

- [Stellar classification: Playground Series S6E6](https://www.kaggle.com/competitions/playground-series-s6e6).
- [UMUD: muscle architecture in ultrasound](https://www.kaggle.com/competitions/umud-challenge-muscle-architecture-in-ultrasound-data).
- [Pokémon TCG AI Battle Challenge Simulation](https://www.kaggle.com/competitions/pokemon-tcg-ai-battle/).

## Ultrasound methods and models

The November experiments follow [prvsiyan's geometry and texture notebook](https://www.kaggle.com/code/prvsiyan/trying-some-stuff-with-ultrasound-geometry), which combines geometric measurements with an image-texture angle estimate. Its code uses the Apache 2.0 license.

The notebook builds on [mawramusawwar's geometry and texture method](https://www.kaggle.com/code/mawramusawwar/umud-two-u-nets-texture-angle-lb-0-30652) and [watehell's training recipe](https://www.kaggle.com/code/watehell/ans-is-simple-physical-scale-u-net-geometry).

Pretrained model sources:

- [Base U-Net pair](https://www.kaggle.com/datasets/watehell/umud-r34-unet-weights), CC BY-NC-SA 4.0.
- [Five-fold U-Net pairs](https://www.kaggle.com/datasets/prvsiyan/umud-r34-5fold-unet-weights), CC BY-NC 4.0.

The earlier experiments used ResNet-34 U-Nets trained on the competition's aponeurosis and fascicle masks, with a 35-image expert benchmark for measurement comparisons.

## Pokémon TCG agent

The proposed general pilot would learn how card effects change the board and use those effects to plan with unfamiliar decks. The records below cover component and gameplay tests. The deck-general learner did not reach an end-to-end test.

The June technical program and replay transplant note describe the card-by-zone and retrieval ideas. The July 6 briefing and July 13 research ledger record the main comparison and representation experiments. The July 21 causal foundation separates tested mechanics from the proposed work on smaller decision-specific games.

| Experiment | Comparison |
|---|---|
| June ladder builds | Initial rules 617.2, search 640.7 and 697.7, search with a learned position evaluator 422.1, best retained rule-based build 770.9. These are recorded public scores for different submissions. |
| Search depth | The two-ply variant won 7 of 20 local games against the one-ply search. The comparison was small. |
| June replay ranking | On 1,526 held-out decisions from a 200-replay pack, always selecting the first option matched 47.44% of recorded choices. A two-stage model with state–action interactions matched 50.66%. |
| Card embeddings | A neural state-action encoder combined learned card embeddings with effect, board, and move features. It predicted search regret, acceptability, and instability on a pack of 702 decisions from 160 games. The corrected comparison favored statistics available from ordinary search, such as score variance and selection frequency. |
| Replay transplant toy | Restricting retrieval to the same action family reduced held-out value error more than adjusting individual feature weights. Abstaining with weak support reduced wrong-sign examples at a cost in coverage. The experiment used synthetic positions and outcomes. |
| July replay ranking | The sparse ranker matched 56.4% of held-out choices from a pack of 20,000 decisions from wins. The first option matched 39.75% and the scripted pilot’s highest score matched 53.28%. Against a scripted Archaludon opponent, the Munkitempo pilot won 4/24 games on its own and 2/24 with the same ranker breaking ties. Attacks per game fell from 4.17 to 3.17. A separate action-value model trained on both won and lost games returned 13/80 wins against 25/80 for its scripted control. |
| July coaching | The regression set held 5,438 choices from 158 saved games. A coached pilot on a wall deck won 769/1,000 local games against scripted Archaludon. The Battle Cage update won 162/200 against a tested Alakazam list. The older build’s 70/100 includes differences beyond the Battle Cage rule. |
| July move effects | Replay reconstruction yielded 380 inconsistent same-seed continuation checks. The tested immediate effects could be used as labels. The separate toy move-order checker found zero incorrect merges over 4,128 enumerated lines after two repairs. |
| Attack trade-offs | Adding card draw to the comparison withdrew a proposed switch that traded one drawn card for 10 more damage. The verifier retained 132 locally stronger attacks on 3,420 saved positions and changed zero choices while observing 190 targeted games. Its comparisons use recorded immediate effects. |
| Outcomes and single changes | Self-play runs tried terminal rewards and interventions that changed a choice or a bounded part of a turn around the incumbent pilot. The evaluated learned candidates did not yield a stronger replacement. |
| Toy decisions with resource costs and draws | The exact solver evaluated 14,375 decision states across three tested configurations. Grouping by the immediate effects of available moves left two conflicts. A hand-specified representation with knockout timing, the fraction of useful cards left to draw, and hand and bench features preserved the optimal choices in 4,644 groups. |
| August Ogerpon playbook | Local wins against the same tuned Marnie pilot were 30.7% for the generic pilot (300 games), 41.5% with preferences mined from winners (600 games), and 50.4% with the added bench rule (605/1,200). A later gate against a newer Marnie build recorded 46.8% over 500 games. |

### Final-day loss audit

The audit of Kaggle episode 93766151 reproduced moves from the uploaded Ogerpon pilot. It exposed a discard scoring error, a manual attachment that blocked Teal Dance, and a target switch with no attack available. The combined repair corrected all four checked failure frames and won 30 of 50 local games against the uploaded version. [Teal Dance card entry](https://www.pokemon.com/us/pokemon-tcg/pokemon-cards/series/sv8pt5/177).

[Research retrospective](https://lacrimaeaware.github.io/kaggle-experiments/pokemon.html) · [Simulator documentation](https://matsuoinstitute.github.io/cabt/#observation-structures).

The selected code uses the [MIT license](LICENSE). Competition data and third-party models retain their providers' terms.
