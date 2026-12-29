# GoodHeat Fiber Lab

An interactive look at what fabric is made of, from the cotton plant down to the polymer chain. Built for [GoodHeat](https://goodheat.life), an apparel label founded in Philadelphia in 2017.

**[Try it in your browser](https://jeffers97.github.io/fiber-lab/)**

## What's inside

- **Anatomy:** move a lens over a cotton plant to see the boll, seed, fiber, leaf and stem up close.
- **Chemistry:** set the length of a cellulose chain and see its molar mass and stretched-out length.
- **Specimens:** turn 3D models of cotton, polyester, nylon, wool and silk.
- **Process:** follow cotton through eight stages, from harvest to garment.

It works with a mouse, touch or a keyboard, and respects the reduced-motion setting.

## The molecules

`scripts/molecules.py` builds each model with [RDKit](https://www.rdkit.org/). It starts from the polymer's chemistry, generates 3D shapes, relaxes them with the MMFF94 force field, and saves the coordinates to `src/data/molecules.json`. It checks the stereochemistry first: β-D-glucose for cellulose, and L-amino acids for wool and silk.

Each model is a short piece with capped ends, not a full chain. Nylon is drawn fully stretched and silk uses β-sheet angles, as in their crystals. Wool shows the disulfide bridge between two chains, not the full α-helix. In the fiber itself, neighboring chains would shift these shapes slightly.

The page draws the models in SVG with its own small 3D projection, so there is no 3D library to download.

## Run it

Needs Node 22.

```sh
npm install
npm run dev      # local site
npm test         # chemistry, projection and data checks
npm run build    # finished site in dist/
```

GitHub rebuilds the molecules when `scripts/molecules.py` changes. To do it yourself: `pip install rdkit`, then `python scripts/molecules.py`.

## Sources

| Fact | Source |
| --- | --- |
| Nearly 500,000 fibers per boll | [CottonWorks](https://cottonworks.com/resources/production-dictionary/boll/) |
| About 7,000 years of cotton use | Moulherat et al., *Journal of Archaeological Science* 29 (2002), on thread from Mehrgarh |
| Around 10,000 glucose units per chain, 65–70% crystalline | [NPTEL, The polymer system of cotton](https://archive.nptel.ac.in/content/storage2/courses/116102026/cotton-m3/the%20polymer%20system%20of%20cotton.htm) |
| Chain repeat of 1.038 nm per two units | [Nishiyama et al., *JACS* 124 (2002)](https://polysac3db.cermav.cnrs.fr/db-connect.php?number=63), cellulose Iβ |
| Cotton tensile strength, 287–597 MPa | [Frontiers in Chemistry 1:43 (2014), Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC3982556/table/T1) |
| Moisture regain | [Yarn conditioning](https://en.wikipedia.org/wiki/Yarn_conditioning), within the listed ranges |
| Reactive dyes bond covalently to cellulose | [Materials 15 (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8954620) |
| Mercerizing lowers crystallinity and opens up hydroxyl groups | [RSC Advances 12 (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8981110) |
| Roller gins before Whitney's 1794 patent | [USDA Agricultural Research Service](https://www.ars.usda.gov/research/publications/publication/?seqNo115=368524) |

Heat limits are approximate. Published values vary with heating time and test method.
