import type { Extension } from '@uiw/react-codemirror'
import { cpp } from '@codemirror/lang-cpp'
import { go } from '@codemirror/lang-go'
import { java } from '@codemirror/lang-java'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { rust } from '@codemirror/lang-rust'
import type { CodeLanguage } from '../../meetUtils'

export function languageExtension(lang: CodeLanguage): Extension {
  switch (lang) {
    case 'javascript':
      return javascript()
    case 'typescript':
      return javascript({ typescript: true })
    case 'python':
      return python()
    case 'java':
      return java()
    case 'cpp':
      return cpp()
    case 'go':
      return go()
    case 'rust':
      return rust()
  }
}

export function commentPrefix(lang: CodeLanguage) {
  return lang === 'python' ? '#' : '//'
}

export const STARTERS: Record<CodeLanguage, string> = {
  javascript: `// Write your solution here. console.log output shows below the editor.
function solve(input) {
  return input
}

console.log(solve([3, 1, 2]))
`,
  typescript: `// Write your solution here.
function solve(input: number[]): number[] {
  return input
}

console.log(solve([3, 1, 2]))
`,
  python: `# Write your solution here.
def solve(values: list[int]) -> list[int]:
    return values


if __name__ == "__main__":
    print(solve([3, 1, 2]))
`,
  java: `import java.util.*;

public class Main {
    static int[] solve(int[] input) {
        return input;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(solve(new int[] {3, 1, 2})));
    }
}
`,
  cpp: `#include <iostream>
#include <vector>

std::vector<int> solve(std::vector<int> input) {
    return input;
}

int main() {
    for (int v : solve({3, 1, 2})) std::cout << v << ' ';
    std::cout << '\\n';
}
`,
  go: `package main

import "fmt"

func solve(input []int) []int {
	return input
}

func main() {
	fmt.Println(solve([]int{3, 1, 2}))
}
`,
  rust: `fn solve(input: Vec<i32>) -> Vec<i32> {
    input
}

fn main() {
    println!("{:?}", solve(vec![3, 1, 2]));
}
`,
}

/** Wrap text into comment lines of at most `width` characters. */
export function asComment(lang: CodeLanguage, lines: string[], width = 76) {
  const prefix = commentPrefix(lang)
  const out: string[] = []
  for (const line of lines) {
    if (!line) {
      out.push(prefix)
      continue
    }
    let current = ''
    for (const word of line.split(/\s+/)) {
      if ((current + ' ' + word).trim().length > width) {
        out.push(`${prefix} ${current.trim()}`)
        current = word
      } else current += ` ${word}`
    }
    if (current.trim()) out.push(`${prefix} ${current.trim()}`)
  }
  return out.join('\n')
}
