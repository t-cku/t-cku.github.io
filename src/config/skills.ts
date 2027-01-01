// Skills on the Engineering page, drawn as a small circuit per category:
// VDD → stages in series → GND. A stage is one skill, or an array of skills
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
      // Left to right is the design flow: fundamentals (logic, state machines, serial
      // comms) → write and simulate the design (language + simulator) →
      // transistor-level design (method + tool) → where it runs.
      ['Digital Logic', 'Finite State Machines', 'UART'],
      ['Verilog', 'QuestaSim'],
      ['CMOS/VLSI circuit design', 'Cadence Virtuoso'],
      ['FPGA', 'Microcontrollers (Arduino and Raspberry Pi)'],
    ],
  },
  {
    label: 'AI Tools',
    circuit: [['Claude Code', 'Cursor', 'GitHub Copilot'], 'Google Antigravity'],
  },
];
