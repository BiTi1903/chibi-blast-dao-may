import globals from 'globals';

export default [
 {ignores:['public/**/three*.js','public/vendor/**','public/**/*.min.js']},
 {files:['**/*.{js,mjs}'],rules:{
  'no-undef':'error','no-unused-vars':['error',{args:'none',caughtErrors:'none',ignoreRestSiblings:true}],
  'no-dupe-keys':'error','no-unreachable':'error','no-func-assign':'error'
 }},
 {files:['public/**/*.js'],languageOptions:{globals:{...globals.browser,...globals.serviceworker,AudioWorkletProcessor:'readonly',registerProcessor:'readonly'}}},
 {files:['worker/**/*.js'],languageOptions:{globals:{...globals.worker,WebSocketPair:'readonly'}}},
 {files:['server.mjs'],languageOptions:{globals:globals.node}}
];
