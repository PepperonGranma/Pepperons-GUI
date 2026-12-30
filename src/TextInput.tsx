import type { ComponentProps } from 'react'

/**
 * Every text field. Addresses, flags and names are not prose, so the browser's spelling
 * marks, corrections and suggestion lists stay out of them.
 */
export function TextInput(props: ComponentProps<'input'>) {
  return <input type="text" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} {...props} />
}
