"""Builds src/data/molecules.json: 3D coordinates for a short piece of each fiber's polymer.

    pip install rdkit
    python scripts/molecules.py

Structures start as SMILES (a cellulose chain is joined up from glucose units), are given 3D
shapes by RDKit's ETKDG method, relaxed with the MMFF94 force field, and turned so the chain runs
left to right. The stereochemistry is checked before anything is written.
"""

import json
from pathlib import Path

import numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem, Descriptors, rdMolTransforms

SEED = 7
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "molecules.json"

BETA_D_GLUCOSE = "OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O"
PEPTIDE_STEP = Chem.MolFromSmarts("[CX3](=O)[NX3][CX4][CX3](=O)[NX3]")


def cellulose(units):
    """Joins glucose units: each C1 is linked through oxygen to the C4 of the next unit."""
    # C1 is the ring carbon with two oxygens; C4 sits next to C5, the carbon carrying CH2OH.
    pattern = Chem.MolFromSmarts("[OX2H][CX4]1[OX2][CX4]([CH2][OX2H])[CX4]([OX2H])[CX4][CX4]1")
    glucose = Chem.MolFromSmiles(BETA_D_GLUCOSE)
    size = glucose.GetNumAtoms()
    o1, _, _, _, _, _, c4, o4, _, _ = glucose.GetSubstructMatch(pattern)
    chain = Chem.Mol(glucose)
    for _ in range(units - 1):
        chain = Chem.CombineMols(chain, glucose)
    chain = Chem.RWMol(chain)
    extra = []
    for i in range(units - 1):
        nxt = (i + 1) * size
        carbon = chain.GetAtomWithIdx(nxt + c4)
        place = [b.GetOtherAtomIdx(nxt + c4) for b in carbon.GetBonds()].index(nxt + o4)
        chain.RemoveBond(nxt + c4, nxt + o4)
        chain.AddBond(nxt + c4, i * size + o1, Chem.BondType.SINGLE)
        # The new bond goes last in the list, and an odd shift would mirror the carbon.
        if (carbon.GetDegree() - 1 - place) % 2:
            carbon.InvertChirality()
        extra.append(nxt + o4)
    for atom in sorted(extra, reverse=True):
        chain.RemoveAtom(atom)
    mol = chain.GetMol()
    Chem.SanitizeMol(mol)
    return Chem.MolFromSmiles(Chem.MolToSmiles(mol))


def shape(mol, straighten=None, tries=300):
    """Returns the molecule with hydrogens and its most stretched-out relaxed shape."""
    mol = Chem.AddHs(mol)
    params = AllChem.ETKDGv3()
    params.randomSeed = SEED
    ids = list(AllChem.EmbedMultipleConfs(mol, tries, params))
    if straighten:
        for i in ids:
            straighten(mol, mol.GetConformer(i))
    AllChem.MMFFOptimizeMoleculeConfs(mol, maxIters=4000)

    def length(i):
        xyz = mol.GetConformer(i).GetPositions()
        return np.linalg.norm(xyz[:, None] - xyz[None], axis=-1).max()

    best = max(ids, key=length)
    return mol, mol.GetConformer(best).GetPositions()


def flat_zigzag(mol, conf):
    """Turns every chain bond trans, as in crystalline nylon."""
    for bond in mol.GetBonds():
        a, b = bond.GetBeginAtom(), bond.GetEndAtom()
        if bond.IsInRing() or bond.GetBondType() != Chem.BondType.SINGLE:
            continue
        left = [n.GetIdx() for n in a.GetNeighbors() if n.GetSymbol() in "CN" and n.GetIdx() != b.GetIdx()]
        right = [n.GetIdx() for n in b.GetNeighbors() if n.GetSymbol() in "CN" and n.GetIdx() != a.GetIdx()]
        if left and right:
            rdMolTransforms.SetDihedralDeg(conf, left[0], a.GetIdx(), b.GetIdx(), right[0], 180)


def beta_strand(mol, conf):
    """Sets the backbone angles of an antiparallel beta sheet, as in crystalline silk."""
    for c0, _, n, ca, c, _, n1 in mol.GetSubstructMatches(PEPTIDE_STEP):
        rdMolTransforms.SetDihedralDeg(conf, c0, n, ca, c, -139)
        rdMolTransforms.SetDihedralDeg(conf, n, ca, c, n1, 135)


def centers(mol):
    return [label for _, label in Chem.FindMolChiralCenters(mol, useLegacyImplementation=False)]


def export(mol, xyz):
    xyz = xyz - xyz.mean(axis=0)
    axes = np.linalg.svd(xyz, full_matrices=False)[2]
    if np.linalg.det(axes) < 0:  # a mirror image would flip the stereochemistry
        axes[2] *= -1
    xyz = xyz @ axes.T
    atoms = [
        {
            "element": a.GetSymbol(),
            "xyz": [round(float(v), 2) for v in p],
            # Hydrogens on carbon can be hidden; the ones that hydrogen-bond always show.
            **({"onCarbon": True} if a.GetSymbol() == "H" and a.GetNeighbors()[0].GetSymbol() == "C" else {}),
        }
        for a, p in zip(mol.GetAtoms(), xyz)
    ]
    order = {"SINGLE": 1, "DOUBLE": 2, "AROMATIC": 1.5}
    bonds = [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), order[str(b.GetBondType())]] for b in mol.GetBonds()]
    return {"atoms": atoms, "bonds": bonds}


def main():
    glucose = Chem.MolFromSmiles(BETA_D_GLUCOSE)
    chain = cellulose(3)
    assert Chem.MolToInchiKey(glucose) == "WQZGKKKJIJFFOK-VFUOTHLCSA-N", "not beta-D-glucose"
    assert Chem.MolToInchiKey(cellulose(2)) == "GUBGYTABKSRVRQ-QRZGKKJRSA-N", "not cellobiose"

    silk = Chem.MolFromSmiles("CC(=O)NCC(=O)N[C@@H](C)C(=O)NCC(=O)N[C@@H](C)C(=O)NCC(=O)N[C@@H](CO)C(=O)NC")
    wool = Chem.MolFromSmiles(
        "CC(=O)N[C@@H](C)C(=O)N[C@@H](CSSC[C@H](NC(=O)[C@H](C)NC(C)=O)C(=O)NC)C(=O)NC"
    )
    assert centers(silk) == ["S", "S", "S"], "silk needs L-amino acids"
    assert sorted(centers(wool)) == ["R", "R", "S", "S"], "wool needs L-alanine and L-cysteine"

    pet = Chem.MolFromSmiles("COC(=O)c1ccc(cc1)C(=O)OCCOC(=O)c1ccc(cc1)C(=O)OC")
    nylon = Chem.MolFromSmiles("CC(=O)NCCCCCCNC(=O)CCCCC(=O)NC")
    built = {
        "cotton": export(*shape(chain)),
        "polyester": export(*shape(pet)),
        "nylon": export(*shape(nylon, flat_zigzag, 20)),
        "wool": export(*shape(wool)),
        "silk": export(*shape(silk, beta_strand, 40)),
    }
    OUT.write_text(json.dumps(built, separators=(",", ":")) + "\n")
    for name, m in built.items():
        xs = [a["xyz"][0] for a in m["atoms"]]
        print(f"{name:10} {len(m['atoms']):3} atoms, {max(xs) - min(xs):.1f} angstroms long")
    print("cellotriose", round(Descriptors.MolWt(chain), 2), "g/mol")


if __name__ == "__main__":
    main()
