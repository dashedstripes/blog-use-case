import {Stack, Text, Flex, Box} from '@sanity/ui'
import type {StringInputProps, TextInputProps} from 'sanity'

/**
 * Wraps the default input and renders a colour-coded meter showing where
 * the current length sits relative to SEO targets:
 *   - title: green 40–60, amber 0–40 / 60–70, red 70+
 *   - description: green 120–160, amber 0–120 / 160–200, red 200+
 *
 * The meter reads which field it's on from props.schemaType.name so it
 * doesn't need configuration — just `components: {input: CharacterMeter}`
 * on any string/text field with a recognised name.
 */
export function CharacterMeter(props: StringInputProps | TextInputProps) {
  const {renderDefault, value, schemaType} = props
  const length = typeof value === 'string' ? value.length : 0

  const targets = getTargets(schemaType.name)
  const tone = length === 0 ? 'muted' : getTone(length, targets)
  const pct = Math.min(100, (length / targets.max) * 100)

  return (
    <Stack space={2}>
      {renderDefault(props)}
      <Flex align="center" gap={3}>
        <Box flex={1} style={{position: 'relative'}}>
          <Box
            style={{
              height: 4,
              borderRadius: 2,
              background: '#e5e7eb',
              width: '100%',
            }}
          />
          <Box
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: 4,
              borderRadius: 2,
              width: `${pct}%`,
              background: getColor(tone),
              transition: 'width 120ms ease',
            }}
          />
        </Box>
        <Text
          size={0}
          muted={tone === 'muted'}
          style={{
            color: tone === 'muted' ? undefined : getColor(tone),
            minWidth: 80,
            textAlign: 'right',
          }}
        >
          {length} / {targets.max} chars
        </Text>
      </Flex>
      {tone === 'warning' && length > 0 && (
        <Text size={0} muted>
          Aim for {targets.idealMin}–{targets.idealMax} characters for best SEO.
        </Text>
      )}
    </Stack>
  )
}

type Targets = {idealMin: number; idealMax: number; max: number}

function getTargets(fieldName: string): Targets {
  if (fieldName === 'metaTitle') return {idealMin: 40, idealMax: 60, max: 70}
  if (fieldName === 'metaDescription') return {idealMin: 120, idealMax: 160, max: 200}
  // Fallback for any other field the component gets wired to.
  return {idealMin: 40, idealMax: 80, max: 120}
}

function getTone(length: number, {idealMin, idealMax, max}: Targets) {
  if (length > max) return 'danger'
  if (length >= idealMin && length <= idealMax) return 'success'
  return 'warning'
}

function getColor(tone: string) {
  switch (tone) {
    case 'success':
      return '#16a34a'
    case 'warning':
      return '#d97706'
    case 'danger':
      return '#dc2626'
    default:
      return '#9ca3af'
  }
}
