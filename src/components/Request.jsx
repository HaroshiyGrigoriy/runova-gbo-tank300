import useApplicationForm from "../hooks/useApplicationForm";
import "../styles/request.css";

export default function Request({ id = "request" }) {
  const {
    form, touched, errors, sending, sent, setSent, message,
    handleChange: onChange, handleBlur: onBlur, handleSubmit: submit, canSubmit: canSend,
  } = useApplicationForm('request-section');

  /* ────────── UI ────────── */
  return (
    <section id={id} className="request-section">
      <div className="container">
        {!sent ? (
          <div className="request-form-wrap">
            <h2 className="request-title">Оставить заявку</h2>
            <p className="request-lead">
              Полный <strong>отказ от&nbsp;бензина</strong> для&nbsp;Tank&nbsp;300
            </p>

            <form className="request-form" onSubmit={submit} noValidate>
              {/* Имя */}
              <label className={`field ${touched.name && errors.name ? "error" : ""}`}>
                <span>Имя</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={onChange}
                  onBlur={onBlur}
                  placeholder="Иван"
                />
                {touched.name && errors.name && <em>{errors.name}</em>}
              </label>

              {/* Город */}
              <label className={`field ${touched.city && errors.city ? "error" : ""}`}>
                <span>Город</span>
                <input
                  name="city"
                  value={form.city}
                  onChange={onChange}
                  onBlur={onBlur}
                  placeholder="Москва"
                />
                {touched.city && errors.city && <em>{errors.city}</em>}
              </label>

              {/* Телефон */}
              <label className={`field ${touched.phone && errors.phone ? "error" : ""}`}>
                <span>Телефон</span>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={onChange}
                  onBlur={onBlur}
                  placeholder="+7 9ХХ XXX‑XX‑XX"
                />
                {touched.phone && errors.phone && <em>{errors.phone}</em>}
              </label>

              {/* Комментарий */}
              <label className={`field ${touched.comment && errors.comment ? "error" : ""}`}>
                <span>Комментарий (необязательно)</span>
                <textarea
                  name="comment"
                  rows={3}
                  value={form.comment}
                  onChange={onChange}
                  onBlur={onBlur}
                  placeholder="Марка / пробег / вопросы…"
                />
                {touched.comment && errors.comment && <em>{errors.comment}</em>}
              </label>

              <button
                type="submit"
                aria-label={sending ? "Отправка заявки" : "Отправить"}
                className="request-submit"
                disabled={!canSend}
              >
                {sending ? <span className="spinner" /> : "Отправить"}
              </button>

              {message && <p role="alert">{message} <a href="#contacts">Контакты</a></p>}
              <p className="privacy-note">
                Нажимая кнопку, вы&nbsp;соглашаетесь с&nbsp;обработкой персональных данных
              </p>
            </form>
          </div>
        ) : (
          <div className="request-success">
            <div className="request-success__icon">✅</div>
            <h2>Заявка отправлена</h2>
            <p>Мы свяжемся с&nbsp;вами в&nbsp;ближайшее время.</p>
            <button className="request-submit" onClick={() => setSent(false)}>
              Закрыть
            </button>
          </div>
        )}
      </div>
    </section>
  );
}