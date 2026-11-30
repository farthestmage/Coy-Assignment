import { Suspense } from "react";
import DiscoverView from "@frontend/components/discover/DiscoverView";
import { PersonCardSkeleton } from "@frontend/components/discover/components/PersonCardSkeleton";
import { resolveUserId } from "@frontend/components/discover/functions/resolveUserId";

async function DiscoverEntry({
  searchParams,
}: {
  searchParams: PageProps<"/discover">["searchParams"];
}) {
  const params = await searchParams;
  const userId = resolveUserId(params.userId);
  return <DiscoverView key={userId} userId={userId} />;
}

export default function DiscoverPage(props: PageProps<"/discover">) {
  return (
    <Suspense fallback={<PersonCardSkeleton />}>
      <DiscoverEntry searchParams={props.searchParams} />
    </Suspense>
  );
}
