const say = (ru, en) => document.documentElement.lang === 'en' ? en : ru
// Ключ Web3Forms. Он публичный: умеет только слать письма на почту владельца. Пусто — форма честно говорит, что не подключена
const KEY = '03af7431-aac7-4ecd-98be-4baf1b654f8d'
const form = document.querySelector('form'), status = form.querySelector('.status'), button = form.querySelector('button')
const rules = { name: say('Напишите, как к вам обращаться', 'Please enter your name'), contact: say('Укажите телефон, почту или Telegram', 'Please enter a phone number, email or Telegram'), agree: say('Без согласия мы не сможем вам ответить', 'We need your permission to reply') }
const check = id => {
  const field = form.elements[id], ok = field.type === 'checkbox' ? field.checked : field.value.trim()
  field.setAttribute('aria-invalid', !ok); document.getElementById('e-' + id).textContent = ok ? '' : rules[id]
  return ok
}
for (const id in rules) form.elements[id].addEventListener('input', () => { if (form.elements[id].getAttribute('aria-invalid') === 'true') check(id) })
form.addEventListener('submit', async e => {
  e.preventDefault(); status.textContent = ''
  const wrong = Object.keys(rules).filter(id => !check(id))
  if (wrong.length) return form.elements[wrong[0]].focus()
  if (!KEY) { status.textContent = say('Форма пока не подключена, заявка не отправлена.', 'The form isn’t connected yet. Your message was not sent.'); return }
  button.disabled = true; button.textContent = say('Отправляем…', 'Sending…')
  try {
    const v = Object.fromEntries(new FormData(form)), contact = v.contact.trim()
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        access_key: KEY, subject: 'FOLC: заявка с сайта', botcheck: !!v.botcheck,
        ...(/^\S+@\S+\.\S+$/.test(contact) && { email: contact }), // чтобы на письмо можно было просто ответить
        'Имя': v.name, 'Компания': v.company || 'не указана', 'Контакт': contact, 'Сообщение': v.message || 'нет', 'Язык страницы': document.documentElement.lang
      })
    })
    if (!r.ok || !(await r.json()).success) throw 0
    form.reset(); status.textContent = say('Заявка у нас. Ответим по контакту, который вы оставили.', 'We’ve got your message. We’ll reply using the contact you left.')
  } catch { status.textContent = say('Не удалось отправить. Текст сохранился, попробуйте ещё раз.', 'Couldn’t send. Your text is still here, please try again.') }
  button.disabled = false; button.textContent = say('Отправить', 'Send')
})
