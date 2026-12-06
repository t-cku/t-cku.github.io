// Skills on the Engineering page, drawn as a small circuit per category:
// VCC → stages in series → GND. A stage is one skill, or an array of skills
// wired in parallel (related skills that sit side by side).
export type Stage = string | string[];

export interface SkillCategory {
  label: string;
  circuit: Stage[];
}

export const skillCategories: SkillCategory[] = [
  {
    label: 'Software',
    circuit: [
      'Git/GitHub',
      ['Python', 'Java', 'C++', 'C'],
      ['REST API', 'TCP/IP'],
      'Docker',
      ['Jupyter', 'Google Cloud'],
    ],
  },
  {
    label: 'Hardware',
    circuit: [
      'Digital Logic',
      ['FPGA', 'Verilog'],
      ['Finite State Machines', 'UART'],
      ['Cadence Virtuoso', 'QuestaSim'],
      ['Microcontrollers (Arduino and Raspberry Pi)', 'CMOS/VLSI circuit design'],
    ],
  },
  {
    label: 'AI Tools',
    circuit: [['Claude Code', 'Cursor']],
  },
];
