import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'orval'

const apiTarget = './src/shared/api/generated/api.ts'
const dtoTarget = './src/shared/api/generated/dto.ts'
const axiosResultAlias = /^export type (\w+) = NonNullable<Awaited<ReturnType<typeof (\w+)>>>\r?\n/gm
const adaptedOperations = new Set([
  'getFriendSchedules',
  'getMyShifts',
  'getSocialLinks',
  'linkDevice',
  'moveMySchedule',
  'saveMyShifts',
  'saveMyShiftSeries',
  'saveSocialLinks',
  'subscribeToFriend',
])

export default defineConfig({
  grafic: {
    input: '../backend/dist/openapi.json',
    output: {
      target: apiTarget,
      schemas: { path: dtoTarget, mode: 'single' },
      client: 'axios-functions',
      urlEncodeParameters: true,
      override: {
        mutator: { path: './src/shared/api/axios.ts', name: 'request' },
        operationName: ({ operationId }) =>
          adaptedOperations.has(operationId!) ? `${operationId}Request` : operationId!,
        requestOptions: false,
      },
    },
    hooks: {
      afterAllFilesWrite: async () => {
        const apiFile = new URL(apiTarget, import.meta.url)
        const dtoFile = new URL(dtoTarget, import.meta.url)
        const client = await readFile(apiFile, 'utf8')
        const adapters = await readFile(new URL('./scripts/sdk-adapters.ts.template', import.meta.url), 'utf8')
        // Orval writes inferred Axios return types into the client footer, not the schema file.
        const resultTypes = Array.from(client.matchAll(axiosResultAlias), ([, typeName, method]) =>
          `export type ${typeName} = NonNullable<Awaited<ReturnType<typeof import('./api.ts').${method}>>>`,
        )
        await Promise.all([
          writeFile(apiFile, client.replace(axiosResultAlias, '').trimEnd() + '\n\n' + adapters.replace(/\r\n/g, '\n')),
          appendFile(dtoFile, '\n' + resultTypes.join('\n') + '\n'),
        ])
      },
    },
  },
})
