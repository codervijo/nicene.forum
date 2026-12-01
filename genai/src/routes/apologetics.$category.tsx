import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { categories, pageHead } from "@/lib/forum";
import { getContent } from "@/lib/forum.functions";
import { PageIntro, ResourceList, JoinBand } from "@/components/forum-components";
export const Route = createFileRoute("/apologetics/$category")({
  loader: async ({ params }) => {
    const category = categories.find((item) => item.slug === params.category);
    if (!category) throw notFound();
    return { category, content: await getContent() };
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.category.title ?? "Topic unavailable",
      loaderData?.category.description ?? "Explore The Nicene Forum apologetics resources.",
    ),
  component: Category,
});
function Category() {
  const { category, content } = Route.useLoaderData();
  return (
    <>
      <PageIntro eyebrow="Apologetics resources" title={category.title}>
        <p>{category.description}</p>
      </PageIntro>
      <section className="section">
        <div className="container">
          <Link to="/apologetics" className="text-link mb-8">
            <ArrowLeft size={16} /> All apologetics topics
          </Link>
          <ResourceList content={content} category={category.slug} />
        </div>
      </section>
      <JoinBand />
    </>
  );
}
