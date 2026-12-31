import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import PageHeader from "@/app/_components/page-header"
import RichText from "@/app/_components/rich-text"
import style from "./index.module.css"

export default function NotFoundContent() {
  return (
    <Layout>
      <PageHeader>Tokio puslapio nėra</PageHeader>

      <div className={style.container}>
        <RichText>
          <p>
            Ups, toks puslapis neegzistuoja 🤭 Kviečiame pasidomėti mūsų{" "}
            <Link href="/paslaugos">paslaugomis</Link> arba peržiūrėti mūsų
            atliktus <Link href="/darbai">darbus</Link>.
          </p>
        </RichText>
      </div>
    </Layout>
  )
}
