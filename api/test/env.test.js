import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { loadConfig } from '../src/config/env.js';

describe('loadConfig', () => {
  test('returns default port, corsOrigin, and nodeEnv when env is empty', () => {
    // Arrange
    const env = {};

    // Act
    const config = loadConfig(env);

    // Assert
    assert.deepEqual(config, {
      port: 3000,
      corsOrigin: 'http://localhost:5173',
      nodeEnv: 'development',
    });
  });

  test('applies valid PORT, CORS_ORIGIN, and NODE_ENV overrides', () => {
    // Arrange
    const env = {
      PORT: ' 4000 ',
      CORS_ORIGIN: ' https://turism.example.ro ',
      NODE_ENV: 'production',
    };

    // Act
    const config = loadConfig(env);

    // Assert
    assert.deepEqual(config, {
      port: 4000,
      corsOrigin: 'https://turism.example.ro',
      nodeEnv: 'production',
    });
  });

  test('throws on invalid PORT values', () => {
    // Arrange
    const invalidPorts = ['abc', '0', '-1', '65536', '70000', '3000px', '3.14'];

    // Act & Assert
    for (const badPort of invalidPorts) {
      assert.throws(
        () => loadConfig({ PORT: badPort }),
        /Invalid PORT environment variable/,
        `expected PORT="${badPort}" to throw`,
      );
    }
  });
});
