"use client";

export const Greeting = () => {
  const hour = new Date().getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? "Morning"
      : hour < 17 && hour >= 12
        ? "Afternoon"
        : hour < 21 && hour >= 17
          ? "Evening"
          : "Night";
  const background =
    hour >= 5 && hour < 12
      ? "bg-linear-to-b from-[#17222B] via-black to-black"
      : hour < 17 && hour >= 12
        ? "bg-linear-to-b from-[#19251F] via-black to-black"
        : hour < 21 && hour >= 17
          ? "bg-linear-to-b from-[#281C20] via-black to-black"
          : "bg-linear-to-b from-[#121522] via-black to-black";

  return (
    <>
      <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 ${background}`} />
      <h1 className="text-3xl font-semibold ml-5 mt-5">
        Good {greeting}, <br />
        Grigor Zakaryan
      </h1>
    </>
  );
};
