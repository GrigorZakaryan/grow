import Link from "next/link";

export default function Home() {
  return (
    <div>
      <Link href={"/home"}>
        <button>Get Started</button>
      </Link>
    </div>
  );
}
