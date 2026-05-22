const PATTERNS = [
  { language: 'python',     pattern: /^(def |import |from |print\(|if __name__|class |#!.*python)/m },
  { language: 'java',       pattern: /^(public class |import java\.|public static void main)/m },
  { language: 'cpp',        pattern: /^(#include\s*<|using namespace std;|int main\()/m },
  { language: 'c',          pattern: /^(#include\s*<stdio\.h>|int main\(void\)|printf\()/m },
  { language: 'rust',       pattern: /^(fn main\(|use std::|let mut |println!)/m },
  { language: 'go',         pattern: /^(package main|func main\(|import \(|fmt\.)/m },
  { language: 'javascript', pattern: /(const |let |var |=>|console\.log|require\(|import .* from)/ },
];

export function detectLanguage(code) {
  if (!code || code.trim().length < 5) return null;
  for (const { language, pattern } of PATTERNS) {
    if (pattern.test(code)) return language;
  }
  return null;
}
