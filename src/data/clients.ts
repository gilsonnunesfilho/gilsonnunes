export type Client = {
  slug: string
  name: string
  themes: {
    light: {
      background?: string
      foreground?: string
      accent?: string
    }
    dark: {
      background?: string
      foreground?: string
      accent?: string
    }
  }
}

export type Clients = Readonly<Client[]>

export const clients = [
  {
    slug: 'multiplos-investimentos',
    name: 'Múltiplos Investimentos',
    themes: {
      light: {
        accent: '#0B81C7',
        background: '#E6EDF2',
        foreground: '#004980',
      },
      dark: {
        accent: '#0B81C7',
        background: '#112B42',
        foreground: '#FFFFFF',
      },
    },
  },
  {
    slug: 'mercado-da-torre',
    name: 'Mercado da Torre',
    themes: {
      light: {
        accent: '#F1E9DB',
        background: '#E8B493',
        foreground: '#224C2F',
      },
      dark: {
        accent: '#1F442A',
        background: '#224C2F',
        foreground: '#F1E9DB',
      },
    },
  },
  {
    slug: 'beerdock',
    name: 'BeerDock',
    themes: {
      light: {
        accent: '#30211B',
        background: '#E5D2AF',
        foreground: '#A72B07',
      },
      dark: {
        accent: '#F4E8CE',
        background: '#30211B',
        foreground: '#E1A03A',
      },
    },
  },
  {
    slug: 'forneiro-pizza-bar',
    name: 'Forneiro Pizza Bar',
    themes: {
      light: {
        accent: '#000000',
        background: '#F5F0ED',
        foreground: '#C8102E',
      },
      dark: {
        accent: '#ffffff',
        background: '#1D1D1D',
        foreground: '#C8102E',
      },
    },
  },
  {
    slug: 'connecton',
    name: 'ConnectON',
    themes: {
      light: {
        accent: '#000000',
        background: '#2EC754',
        foreground: '#000000',
      },
      dark: {
        accent: '#2EC754',
        background: '#232323',
        foreground: '#2EC754',
      },
    },
  },
  {
    slug: 'the-tritones',
    name: 'The Tritones',
    themes: {
      light: {
        accent: '#877550',
        background: '#EEEEEE',
        foreground: '#877550',
      },
      dark: {
        accent: '#877550',
        background: '#2D2A26',
        foreground: '#A5936E',
      },
    },
  },
  {
    slug: 'mapee',
    name: 'MAPEE',
    themes: {
      light: {
        accent: '#E46030',
        background: '#EEEEEE',
        foreground: '#216540',
      },
      dark: {
        accent: '#F4AF97',
        background: '#121212',
        foreground: '#7CCFA0',
      },
    },
  },
  {
    slug: 'esc',
    name: 'ESC',
    themes: {
      light: {
        accent: '#87BD4F',
        background: '#eeeeee',
        foreground: '#183F73',
      },
      dark: {
        accent: '#87BD4F',
        background: '#183F73',
        foreground: '#ffffff',
      },
    },
  },
  {
    slug: 'sinalvida',
    name: 'Sinalvida',
    themes: {
      light: {
        accent: '#000000',
        background: '#FDCA2B',
        foreground: '#000000',
      },
      dark: {
        accent: '#FDCA2B',
        background: '#121212',
        foreground: '#FDCA2B',
      },
    },
  },
  {
    slug: 'portland-construcoes',
    name: 'Portland Construções',
    themes: {
      light: {
        accent: '#D7552A',
        background: '#EFF0F0',
        foreground: '#616564',
      },
      dark: {
        accent: '#D7552A',
        background: '#616564',
        foreground: '#ffffff',
      },
    },
  },
  {
    slug: 'portus-delicatessen',
    name: 'Portus Delicatessen',
    themes: {
      light: {
        accent: '#4CB6A4',
        background: '#EEF8F6',
        foreground: '#4CB6A4',
      },
      dark: {
        accent: '#ffffff',
        background: '#008675',
        foreground: '#ffffff',
      },
    },
  },
  {
    slug: 'shopping-carpina',
    name: 'Shopping Carpina',
    themes: {
      light: {
        accent: '#007879',
        background: '#FFF7E3',
        foreground: '#97301E',
      },
      dark: {
        accent: '#E74011',
        background: '#1D2B43',
        foreground: '#AC862D',
      },
    },
  },
  // {
  //   slug: 'paper-lab',
  //   name: 'Paper Lab',
  //   themes: {
  //     light: {
  //       accent: '#007879',
  //       background: '#FFF7E3',
  //       foreground: '#97301E',
  //     },
  //     dark: {
  //       accent: '#A0E9EE',
  //       background: '#211D1D',
  //       foreground: '#FF83C4',
  //     },
  //   },
  // },
  {
    slug: 'fluido-cms',
    name: 'Fluido CMS',
    themes: {
      light: {
        accent: '#007AFF',
        background: '#F2F2F7',
        foreground: '#000000',
      },
      dark: {
        accent: '#0A84FF',
        background: '#1C1C1E',
        foreground: '#ffffff',
      },
    },
  },
  {
    slug: 'imip-educa',
    name: 'IMIP Educa',
    themes: {
      light: {
        accent: '#22C55E',
        background: '#F5F5F4',
        foreground: '#115E59',
      },
      dark: {
        accent: '#22C55E',
        background: '#115E59',
        foreground: '#F5F5F4',
      },
    },
  },
  {
    slug: 'insole-energia',
    name: 'Insole Energia',
    themes: {
      light: {
        accent: '#E54D2E',
        background: '#F9F8F9',
        foreground: '#181925',
      },
      dark: {
        accent: '#E54D2E',
        background: '#181925',
        foreground: '#F9F8F9',
      },
    },
  },
  {
    slug: 'papa-capim',
    name: 'Papa Capim',
    themes: {
      light: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
      dark: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
    },
  },
  {
    slug: 'parraxaxa',
    name: 'Parraxaxá',
    themes: {
      light: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
      dark: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
    },
  },
  {
    slug: '1',
    name: '',
    themes: {
      light: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
      dark: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
    },
  },
  {
    slug: '2',
    name: '',
    themes: {
      light: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
      dark: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
    },
  },
  {
    slug: '3',
    name: '',
    themes: {
      light: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
      dark: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
    },
  },
  {
    slug: '4',
    name: '',
    themes: {
      light: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
      dark: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
    },
  },
  {
    slug: '5',
    name: '',
    themes: {
      light: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
      dark: {
        accent: undefined,
        background: undefined,
        foreground: undefined,
      },
    },
  },
] as const satisfies Clients
