/**
 * Verifica que la fábrica del repositorio de API keys apunte al emulador (MiniStack) sólo
 * cuando el stage es `local`, y use el endpoint por defecto de AWS en staging y prod.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'

const dynamoConstructor = vi.fn()

vi.mock('@aws-sdk/client-dynamodb', async (importOriginal) => {
  const original = await importOriginal<typeof import('@aws-sdk/client-dynamodb')>()
  class DynamoDBClientMock {
    constructor (config?: unknown) {
      dynamoConstructor(config)
    }
  }
  return { ...original, DynamoDBClient: DynamoDBClientMock }
})

const { createApiKeyRepository } = await import('../../src/infrastructure/api-key/api-key.dynamo')

const endpoint = 'http://ministack:4566'

describe('createApiKeyRepository', () => {
  beforeEach(() => {
    dynamoConstructor.mockClear()
  })

  it('usa el endpoint de MiniStack en stage local', () => {
    createApiKeyRepository({ tableName: 't', awsStage: 'local', awsEndpoint: endpoint })
    expect(dynamoConstructor).toHaveBeenCalledWith({ endpoint })
  })

  it.each(['staging', 'prod', 'localstack'])('usa el endpoint de AWS en stage %s', (awsStage) => {
    createApiKeyRepository({ tableName: 't', awsStage, awsEndpoint: endpoint })
    expect(dynamoConstructor).toHaveBeenCalledWith(undefined)
  })
})
