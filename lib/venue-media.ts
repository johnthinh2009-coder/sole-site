import type { ImageAsset } from "@/lib/content";

function clientPhoto(id: string, width: number, height: number, widths: number[], alt: string): ImageAsset {
  return { id, file: `/venue/${id}`, width, height, widths, alt, source: "client", demo: false };
}

export const venueMedia = {
  entrance: clientPhoto("entrance", 720, 1280, [480, 720], "ŚOLE’s entrance at St Clair Village, with its glazed frontage and outdoor bistro seating"),
  storefront: clientPhoto("storefront", 1440, 1080, [560, 960, 1440], "The open ŚOLE shopfront at St Clair Village, with woven chairs outside"),
  seating: clientPhoto("seating", 720, 495, [480, 720], "Light timber chairs and café tables in afternoon light inside ŚOLE"),
  counter: clientPhoto("counter", 535, 489, [360, 535], "The fluted coffee counter and sunlit terrazzo floor inside ŚOLE"),
  printedMenu: clientPhoto("printed-menu", 1070, 1380, [480, 768, 1070], "ŚOLE’s printed ivory menu with a copper wordmark and fine double rules"),
};
