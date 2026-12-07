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

// MessagePort/MessageChannel are deliberately NOT polyfilled from worker_threads.
// React's scheduler picks up a global MessageChannel and drives rendering through
// it; the worker_threads one runs its callbacks on the node event loop, outside
// jsdom's lifecycle, so work scheduled late fires after the test environment is
// torn down and crashes the worker in getActiveElement with "Cannot read
// properties of null (reading 'body')". Without a global MessageChannel the
// scheduler falls back to setTimeout, which jsdom owns and clears on teardown.
Object.assign(global, {
  TextDecoder,
  TextEncoder,
  ReadableStream,
  WritableStream,
  TransformStream,
});
