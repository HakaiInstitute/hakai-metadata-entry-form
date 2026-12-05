// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "regenerator-runtime/runtime";

import { TextEncoder, TextDecoder } from 'util';
// firebase/functions reaches undici, which expects the web streams API on the global.
// jsdom does not provide it, so importing firebase/functions anywhere - src/firebase.js
// does, for the emulator - failed the whole suite with "ReadableStream is not defined".
// Same shape as the TextEncoder polyfill above.
import { ReadableStream, WritableStream, TransformStream } from 'stream/web';
import { MessagePort, MessageChannel } from 'worker_threads';

Object.assign(global, {
  TextDecoder,
  TextEncoder,
  ReadableStream,
  WritableStream,
  TransformStream,
  MessagePort,
  MessageChannel,
});
