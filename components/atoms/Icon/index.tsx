const paths = {
  upRight: "M5 19 19 5M6 5h13v13",
  down: "M12 3v18m-7-7 7 7 7-7",
  right: "M3 12h18m-7-7 7 7-7 7",
  left: "M21 12H3m7-7-7 7 7 7",
  up: "M12 21V3m-7 7 7-7 7 7",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  rotate: "M8 16c-4-.7-6-2-6-4 0-2.7 4.5-5 10-5s10 2.3 10 5c0 2.5-4 4.6-9 5m3-4-4 4 4 3",
  mail: "M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 6l10 7L22 6",
  menu: "M3 8h18M3 16h18",
  close: "M5 5l14 14M19 5 5 19",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
  play: "M6 4l13 8-13 8Z",
  pause: "M8 5v14M16 5v14",
  expand: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
}

export default function Icon({name, size = 18}: {name: keyof typeof paths; size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
