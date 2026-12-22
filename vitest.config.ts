// Configuración de pruebas unitarias (Vitest): resuelve los alias de tsconfig de los submódulos.
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['test/**/*.spec.ts']
  },
  resolve: {
    alias: {
      '@titvo/shared': path.resolve(__dirname, './shared'),
      '@titvo/auth': path.resolve(__dirname, './auth'),
      '@titvo/aws': path.resolve(__dirname, './lib/aws'),
      '@infrastructure': path.resolve(__dirname, './src/infrastructure'),
      '@auth': path.resolve(__dirname, './auth/src'),
      '@aws': path.resolve(__dirname, './lib/aws/src'),
      '@setup': path.resolve(__dirname, './setup/src'),
      '@shared': path.resolve(__dirname, './shared/src')
    }
  }
})
