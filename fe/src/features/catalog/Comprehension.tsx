import { useId, useState } from 'react'
import type { ComprehensionQuestion } from '../../shared/types'
import { Button, Japanese } from '../../shared/ui'

export function Comprehension({ questions }: { questions: ComprehensionQuestion[] }) {
  const group = useId()
  const [choices, setChoices] = useState<Record<number, number>>({})
  const [checked, setChecked] = useState(false)
  const complete = Object.keys(choices).length === questions.length
  const correct = questions.filter((question, index) => question.answer === choices[index]).length

  return <form className="comprehension" onSubmit={event => {
    event.preventDefault()
    if (complete) setChecked(true)
  }}>
    <h3>Kiểm tra bài</h3>
    {questions.map((question, index) => <fieldset key={question.prompt} disabled={checked}>
      <legend>{question.prompt}</legend>
      <div className="comprehension-options">
        {question.options.map((option, answer) => <label key={option}>
          <input type="radio" name={`${group}-${index}`} checked={choices[index] === answer}
            onChange={() => setChoices(current => ({ ...current, [index]: answer }))} />
          {option}
        </label>)}
      </div>
      {checked && <div className="comprehension-feedback">
        <strong>{choices[index] === question.answer ? 'Đúng' : 'Đáp án ' + question.options[question.answer]}</strong>
        <p><Japanese text={question.evidence} reading={question.furigana} /></p>
        <p>{question.explanation}</p>
      </div>}
    </fieldset>)}
    <div className="row">
      {checked ? <>
        <span role="status">Đúng {correct}/{questions.length} câu</span>
        <Button variant="outline" onClick={() => { setChoices({}); setChecked(false) }}>Làm lại</Button>
      </> : <Button type="submit" variant="outline" disabled={!complete}>Kiểm tra đáp án</Button>}
    </div>
  </form>
}
