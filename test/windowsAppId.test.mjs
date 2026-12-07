import test from 'node:test';
import assert from 'node:assert/strict';
import { windowsSquirrelAppUserModelId } from '../src/windowsAppId.js';

test('windowsSquirrelAppUserModelId matches Squirrel convention', () => {
  assert.equal(
    windowsSquirrelAppUserModelId(),
    'com.squirrel.asperadock.asperadock',
  );
  assert.equal(
    windowsSquirrelAppUserModelId({
      packageName: 'asperadock',
      exeName: 'asperadock.exe',
    }),
    'com.squirrel.asperadock.asperadock',
  );
});
