import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { ZoomableTree } from '@/components/ZoomableTree';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/session';

type PersonLite = {
  id: string;
  fullName: string;
  generation: number | null;
  profilePhotoUrl: string | null;
  branch?: { name: string } | null;
};

type Node = {
  id: string;
  fullName: string;
  branchName?: string | null;
  generation?: number | null;
  profilePhotoUrl?: string | null;
  children: Node[];
};

function buildTree(person: PersonLite, childMap: Map<string, PersonLite[]>, seen = new Set<string>()): Node {
  if (seen.has(person.id)) {
    return {
      id: person.id,
      fullName: person.fullName,
      generation: person.generation,
      profilePhotoUrl: person.profilePhotoUrl,
      branchName: person.branch?.name,
      children: []
    };
  }
  seen.add(person.id);
  return {
    id: person.id,
    fullName: person.fullName,
    generation: person.generation,
    profilePhotoUrl: person.profilePhotoUrl,
    branchName: person.branch?.name,
    children: (childMap.get(person.id) || []).map((child) => buildTree(child, childMap, new Set(seen)))
  };
}

export default async function TreePage() {
  const user = await requireUser();
  const [people, parentRels] = await Promise.all([
    prisma.person.findMany({
      where: { isArchived: false },
      include: { branch: true },
      orderBy: [{ generation: 'asc' }, { fullName: 'asc' }],
      take: 800
    }),
    prisma.relationship.findMany({
      where: { type: { in: ['FATHER', 'MOTHER'] } },
      include: { fromPerson: { include: { branch: true } }, toPerson: { include: { branch: true } } }
    })
  ]);

  const childMap = new Map<string, PersonLite[]>();
  const childIds = new Set<string>();
  for (const rel of parentRels) {
    childIds.add(rel.toPersonId);
    const children = childMap.get(rel.fromPersonId) || [];
    if (!children.some((child) => child.id === rel.toPerson.id)) children.push(rel.toPerson);
    childMap.set(rel.fromPersonId, children);
  }

  const roots = people.filter((person) => !childIds.has(person.id)).slice(0, 30);
  const trees = roots.map((root) => buildTree(root, childMap));

  return (
    <AppShell user={user}>
      <PageHeader
        title="Pohon Keluarga"
        description="Tampilan pohon keluarga mendukung zoom, pan/geser, foto profil, cabang, dan generasi. Data dibentuk dari relasi ayah/ibu."
      />
      <ZoomableTree trees={trees} />
    </AppShell>
  );
}
