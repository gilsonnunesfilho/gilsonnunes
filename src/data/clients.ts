import { z } from 'zod'
import * as Banners from '@/components/banners'

export const themeNamesSchema = z.enum(['light', 'dark'])

export const themePropertiesSchema = z.object({
  accent: z.string(),
  background: z.string(),
  foreground: z.string(),
})

export const themeSchema = z.record(themeNamesSchema, themePropertiesSchema)

export const clientSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string(),
  componentName: z.custom<keyof typeof Banners>().optional(),
  description: z.string().optional(),
  imgSrcFg: z.string().optional(),
  imgSrcBg: z
    .object({
      light: z.string().optional(),
      dark: z.string().optional(),
      size: z.string().optional(),
    })
    .optional(),
  themes: themeSchema.optional(),
})

export const clientsSchema = clientSchema.array()

export type Client = z.infer<typeof clientSchema>
export type Clients = z.infer<typeof clientsSchema>

export const clients = [
  {
    slug: 'multiplos-investimentos',
    name: 'Múltiplos Investimentos',
    componentName: 'BannerMultiplosInvestimentos',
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
    componentName: 'BannerMercadoDaTorre',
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
    description: 'Design, Website, Webflow',
    componentName: 'BannerBeerdock',
    imgSrcBg: {
      light: '/images/beerdock-bg.png',
    },
    themes: {
      light: {
        accent: '#30211B',
        background: '#E5D2AF',
        foreground: '#A72B07',
      },
      dark: {
        accent: '#F4E8CE',
        background: '#44322C',
        foreground: '#E1A03A',
      },
    },
  },
  {
    slug: 'forneiro-pizza-bar',
    name: 'Forneiro Pizza Bar',
    imgSrcBg: {
      light: '/images/forneiro-pizza-bar-bg-light.jpg',
      dark: '/images/forneiro-pizza-bar-bg-dark.jpg',
    },
    themes: {
      light: {
        accent: '#000000',
        background: '#F5F0ED',
        foreground: '#C8102E',
      },
      dark: {
        accent: '#FFFFFF',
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
    componentName: 'BannerTheTritones',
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
        background: '#EEEEEE',
        foreground: '#183F73',
      },
      dark: {
        accent: '#87BD4F',
        background: '#183F73',
        foreground: '#FFFFFF',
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
    componentName: 'BannerPortlandConstrucoes',
    themes: {
      light: {
        accent: '#D7552A',
        background: '#EFF0F0',
        foreground: '#616564',
      },
      dark: {
        accent: '#D7552A',
        background: '#616564',
        foreground: '#FFFFFF',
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
        accent: '#FFFFFF',
        background: '#008675',
        foreground: '#FFFFFF',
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
  {
    slug: 'fluido-cms',
    name: 'Fluido CMS',
    componentName: 'BannerFluidoCms',
    themes: {
      light: {
        accent: '#007AFF',
        background: '#F2F2F7',
        foreground: '#000000',
      },
      dark: {
        accent: '#0A84FF',
        background: '#1C1C1E',
        foreground: '#FFFFFF',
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
    componentName: 'BannerPapaCapim',
    themes: {
      light: {
        accent: '#FDD26E',
        background: 'white',
        foreground: '#000',
      },
      dark: {
        accent: '#64A70B',
        background: '#21396E',
        foreground: '#FFF',
      },
    },
  },
  {
    slug: 'parraxaxa',
    name: 'Parraxaxá',
    // imgSrcFg: '/images/parraxaxa-fg.png',
    imgSrcBg: {
      light: '/images/parraxaxa-bg.jpg',
      size: 'cover',
    },
    themes: {
      light: {
        accent: '#33AACC',
        background: '#EBE5D8',
        foreground: '#4F3324',
      },
      dark: {
        accent: '#EECC88',
        background: '#4F3324',
        foreground: '#EBE5D8',
      },
    },
  },
  {
    slug: 'voz-comunicacao',
    name: 'VOZ Comunicação',
    themes: {
      light: {
        accent: '#F15830',
        background: '#F2F2F2',
        foreground: '#242625',
      },
      dark: {
        accent: '#F15830',
        background: '#242625',
        foreground: '#FFFFFF',
      },
    },
  },
  {
    slug: 'suprema-papeis',
    name: 'Suprema Papeis',
    imgSrcBg: {
      light: '/images/suprema-papeis-bg-light.jpg',
      size: 'cover',
    },
  },
  {
    slug: 'kit-festas-48',
    name: 'Kit Festas 48',
    componentName: 'BannerKitFestas48',
    themes: {
      light: {
        background: '#FFB8BB',
        foreground: '#69331F',
        accent: '#8DB3E0',
      },
      dark: {
        background: '#3D75BA',
        foreground: '#F2D896',
        accent: '#F2666D',
      },
    },
  },
  {
    slug: 'surfix',
    name: 'Surfix',
  },
  {
    slug: 'nusa-deli',
    name: 'Nusa Deli',
  },
] as const satisfies Readonly<Clients>

export type ClientSlug = (typeof clients)[number]['slug']

/** Alphabetical, the order the grid and the prev/next links follow */
export const sortedClients = [...clients].sort((a, b) =>
  a.name.localeCompare(b.name),
)
