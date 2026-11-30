import { Suspense } from "react";
import MatchesView from "@frontend/components/matches/MatchesView";
import { MatchesListSkeleton } from "@frontend/components/matches/components/MatchesListSkeleton";
import { resolveUserId } from "@frontend/functions/resolveUserId";

async function MatchesEntry({
  searchParams,
}: {
  searchParams: PageProps<"/matches">["searchParams"];
}) {
  const params = await searchParams;
  const userId = resolveUserId(params.userId);
  return <MatchesView key={userId} userId={userId} />;
}

export default function MatchesPage(props: PageProps<"/matches">) {
  return (
    <Suspense fallback={<MatchesListSkeleton />}>
      <MatchesEntry searchParams={props.searchParams} />
    </Suspense>
  );
}
