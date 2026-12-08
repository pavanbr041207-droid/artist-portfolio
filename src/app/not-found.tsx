import Link from "next/link";
import Container from "@/components/Container";
import { tx } from "@/lib/i18n/translate";

export default function NotFound() {
  return (
    <Container className="py-20 short:py-8">
      <h1 className="font-display text-4xl short:text-2xl">{tx("notFound.title")}</h1>
      <p className="mt-4 text-muted">{tx("notFound.body")}</p>
      <p className="mt-6">
        <Link href="/" className="btn btn-primary">
          {tx("notFound.home")}
        </Link>
      </p>
    </Container>
  );
}
