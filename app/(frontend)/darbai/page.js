import Layout from "@/app/_components/layout"
import PageHeader from "@/app/_components/page-header"
import PortfolioGrid from "@/app/_components/portfolio-grid"
import { getInstagramPosts } from "@/app/_lib/instagram"
import { getMeta } from "@/app/_lib/meta"
import style from "./page.module.css"

const DESCRIPTION =
  "Kvietimų, vardo kortelių, sėdėjimo planų, etikečių, atvirukų, dovanų kuponų ir kitos šventinės spaudos bei grafinio dizaino darbų pavyzdžiai. Spaustuvė Klaipėdoje."

export const metadata = getMeta({
  title: "Darbai",
  description: DESCRIPTION,
  path: "/darbai",
})

export default async function PortfolioPage() {
  return (
    <Layout>
      <PageHeader>Darbai</PageHeader>

      <p className={style.description}>{DESCRIPTION}</p>

      <div className={style.grid}>
        <PortfolioGrid posts={await getInstagramPosts()} />
      </div>
    </Layout>
  )
}
