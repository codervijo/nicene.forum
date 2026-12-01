import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getContent } from "@/lib/forum.functions";
import { pageHead } from "@/lib/forum";
import { PageIntro } from "@/components/forum-components";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/resources/$slug")({
  loader: async ({ params }) => {
    const content = await getContent();
    const article = content.articles.find((item) => item.slug === params.slug);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "Resource unavailable",
      loaderData?.excerpt ?? "The Nicene Forum resource library.",
    ),
  component: Resource,
});
function Resource() {
  const article = Route.useLoaderData();
  return (
    <>
      <PageIntro eyebrow={article.format} title={article.title}>
        <p>{article.excerpt}</p>
      </PageIntro>
      <section className="section">
        <div className="container">
          <div className="article-body">
            <Link to="/apologetics" className="text-link mb-8">
              <ArrowLeft size={16} /> Back to resources
            </Link>
            <p>{article.body}</p>
            {article.external_url?.startsWith("https://") && (
              <Button asChild variant="outline" className="mt-8">
                <a href={article.external_url} target="_blank" rel="noopener noreferrer">
                  Open {article.format.toLowerCase()} <ArrowUpRight />
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
