
import { fetchPaperID } from "@/app/actions/get-papers-by-id";
import RelatedPapers from "@/components/RelatedPaper";
import Loader from "@/components/ui/loader";
import { type PaperResponse } from "@/interface";
import { courseCodeOrName } from "@/lib/utils/string";
import { type Metadata } from "next";
import { redirect } from "next/navigation";
import { PaperProvider } from "@/context/PaperContext";
import PDFViewer from "@/components/newPdfViewer";
import { getPaperById } from "@/lib/services/paper";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  try {
    const paper: PaperResponse | null = await fetchPaperID(params.id);

    if (paper) {
      const title = `${paper.subject} | ${paper.exam} | ${paper.slot} | DSU Papers`;

      const description = `Access the ${paper.exam} question paper for ${paper.subject} at Dayananda Sagar University. Browse previous-year exam papers and academic resources on DSU Papers.`;

      return {
        title,
        description,

        icons: [{ rel: "icon", url: "/assets/images/favicon.svg" }],

        openGraph: {
          title,
          description,
          images: [{ url: "/assets/images/papers.png" }],
          type: "website",
          siteName: "DSU Papers",
        },

        twitter: {
          card: "summary_large_image",
          title,
          description,
          images: ["/assets/images/papers.png"],
        },

        applicationName: "DSU Papers",

        keywords: [
          "DSU Papers",
          "Dayananda Sagar University",
          "DSU question papers",
          "DSU previous year question papers",
          "DSU exam papers",
          "DSU CAT papers",
          "DSU FAT papers",
          "DSU academic resources",
          "question paper repository",
          "exam preparation",
          "student resources",
          `${paper.subject} question paper`,
          `${paper.exam} question paper`,
          `${paper.slot} question paper`,
          `${paper.year} question paper`,
          `${paper.subject} ${paper.exam} question paper`,
          `${paper.subject} ${paper.year} question paper`,
          `${paper.exam} ${paper.year} question paper`,
        ],

        robots: "index, follow",
      };
    }

    return {
      title: "Paper not found | DSU Papers",
    };
  } catch {
    return {
      title: "Paper not found | DSU Papers",
    };
  }
}

const PaperPage = async ({ params }: { params: { id: string } }) => {
  async function getPaper() {
    try {
      return await getPaperById(params.id);
    } catch (err) {
      if (err instanceof Error && err.message === "paper not found") {
        redirect("/");
      }

      return err instanceof Error
        ? err.message
        : "Failed to fetch paper";
    }
  }

  const paper = await getPaper();

  if (!paper) {
    return <Loader prop="h-screen w-screen" />;
  }

  return (
    <div>
      {typeof paper === "string" ? (
        <div className="text-center text-red-500">
          <h1 className="text-xl font-semibold">Error</h1>
          <p>{paper}</p>
        </div>
      ) : (
        <>
          <h1 className="my-6 flex justify-center gap-4 text-center font-play text-2xl font-semibold md:mb-10 md:text-3xl">
            <div>
              {paper.subject} {paper.exam} {paper.slot} {paper.year}
            </div>
          </h1>

          <center>
            <PaperProvider
              value={{
                paperId: params.id,
                subject: paper.subject,
                exam: paper.exam,
                slot: paper.slot,
                year: paper.year,
              }}
            >
              <PDFViewer
                url={`/api/paper-file/${paper._id}`}
                name={`${courseCodeOrName(paper.subject)}-${paper.exam}-${paper.slot}-${paper.year}`}
              />
            </PaperProvider>
          </center>

          <RelatedPapers />
        </>
      )}
    </div>
  );
};

export default PaperPage;
