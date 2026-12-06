import DashBread from "@/components/dashboard/DashBread";
import EditPortfolioLoader from "@/components/dashboard/portfolio/EditPortfolioLoader";
import { decodeRouteParam } from "@/lib/articleUtils";

const Work = async ({ params }) => {
  const { work } = await params;
  const decodedSlug = decodeRouteParam(work);

  return (
    <main className="flex flex-col gap-4">
      <section>
        <DashBread title="Portfolio" subtitle="Edit Portfolio" />
        <div className="flex items-center justify-between gap-5">
          <h1 className="text-4xl font-semibold">Edit Portfolio</h1>
        </div>
      </section>
      <section>
        <EditPortfolioLoader slug={decodedSlug} />
      </section>
    </main>
  );
};

export default Work;
