import React, { useEffect, useRef } from "react";
import "./Modal.css";
import useApplicationForm from "../hooks/useApplicationForm";

export default function Modal({ onClose, source = "default" }) {
  const {
    form, touched, errors, sending, sent, message,
    handleChange, handleBlur, handleSubmit, canSubmit,
  } = useApplicationForm(source);
  const overlayRef = useRef(null);
  const containerRef = useRef(null);

  // Фокус на первое поле
  useEffect(() => {
    const first = containerRef.current?.querySelector("input[name='name']");
    if (first) first.focus();
  }, []);

  // Esc закрытие
  useEffect(() => {
    const esc = e => e.key === "Escape" && !sending && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [sending, onClose]);

  // Клик по фону
  const handleOverlayClick = e => {
    if (e.target === overlayRef.current && !sending) {
      onClose();
    }
  };

  return (
    <div
      className="modal-overlay modal-fade-in"
      ref={overlayRef}
      onMouseDown={handleOverlayClick}
      aria-modal="true"
      role="dialog"
    >
      <div className={`modal-shell ${sent ? "modal-shell--sent" : ""}`} ref={containerRef}>
        <button
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Закрыть"
          disabled={sending}
        >
          ✕
        </button>

        {!sent && (
          <div className="modal-grid">
            <div className="modal-visual">
              <div className="modal-visual__layer" />
              <div className="modal-visual__caption">
                <h3>ГБО 6 поколения</h3>
                <p>Полный отказ от бензина для Tank 300</p>
              </div>
            </div>

            <div className="modal-form-wrap">
              <h2 className="modal-title">Оставить заявку</h2>
              <p className="modal-sub">
                Заполни форму — мы перезвоним и рассчитаем экономию под твой пробег.
              </p>

              <form onSubmit={handleSubmit} className="modal-form" noValidate>
                <div className={`field ${touched.name && errors.name ? "field--error" : ""}`}>
                  <label htmlFor="modal-name">Имя</label>
                  <input
                    id="modal-name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Иван"
                  />
                  {touched.name && errors.name && (
                    <span className="field__error">{errors.name}</span>
                  )}
                </div>

                <div className={`field ${touched.city && errors.city ? "field--error" : ""}`}>
                  <label htmlFor="modal-city">Город</label>
                  <input
                    id="modal-city"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Москва"
                  />
                  {touched.city && errors.city && (
                    <span className="field__error">{errors.city}</span>
                  )}
                </div>

                <div className={`field ${touched.phone && errors.phone ? "field--error" : ""}`}>
                  <label htmlFor="modal-phone">Телефон</label>
                  <input
                    id="modal-phone"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="+7 9XX XXX XX XX"
                  />
                  {touched.phone && errors.phone && (
                    <span className="field__error">{errors.phone}</span>
                  )}
                </div>

                <div className={`field ${touched.comment && errors.comment ? "field--error" : ""}`}>
                  <label htmlFor="modal-comment">Комментарий (необязательно)</label>
                  <textarea
                    id="modal-comment"
                    name="comment"
                    rows={3}
                    value={form.comment}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Марка / пробег / вопросы…"
                  />
                  {touched.comment && errors.comment && (
                    <span className="field__error">{errors.comment}</span>
                  )}
                </div>

                <button
                  type="submit"
                  aria-label={sending ? "Отправка заявки" : "Отправить"}
                  className="modal-submit"
                  disabled={!canSubmit}
                >
                  {sending ? (
                    <span className="spinner" />
                  ) : (
                    "Отправить"
                  )}
                </button>

                {message && <p role="alert">{message} <a href="#contacts" onClick={onClose}>Контакты</a></p>}
                <div className="privacy-note">
                  Нажимая кнопку, вы соглашаетесь с обработкой данных.
                </div>
              </form>
            </div>
          </div>
        )}

        {sent && (
          <div className="modal-success">
            <div className="modal-success__icon">✅</div>
            <h2>Заявка отправлена</h2>
            <p>
              Мы свяжемся с тобой в ближайшее время.  
              Пока можешь продолжить изучать преимущества системы.
            </p>
            <button className="modal-submit" onClick={onClose}>
              Закрыть
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
