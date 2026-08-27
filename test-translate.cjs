#!/usr/bin/env node

// Test translation
const PHRASES = [
  ['Time Efficiency', 'Eficiencia de Tiempo'],
  ['Saves time by automating', 'Ahorra tiempo automatizando'],
  ['Provides a budget-friendly alternative to', 'Proporciona una alternativa económica a'],
  ['The interface is intuitive, making it accessible for users of all', 'La interfaz es intuitiva, lo que la hace accesible para usuarios de todos'],
];
const SORTED_PHRASES = PHRASES.sort((a, b) => b[0].length - a[0].length);

function translateText(text) {
  let result = text;
  for (const [eng, esp] of SORTED_PHRASES) {
    const regex = new RegExp(eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(regex, esp);
  }
  return result;
}

const test = 'Time Efficiency: Saves time by automating content creation, reducing the need for manual work.';
console.log('Test 1:', translateText(test));

const test2 = 'The interface is intuitive, making it accessible for users of all experience levels.';
console.log('Test 2:', translateText(test2));