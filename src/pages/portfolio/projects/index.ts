import waterStation from "././water-station/data";
import type { ProjectData } from "././water-station/data";

export type { ProjectData };

const projects: Record<string, ProjectData> = {
  [waterStation.id]: waterStation,
};

export default projects;
