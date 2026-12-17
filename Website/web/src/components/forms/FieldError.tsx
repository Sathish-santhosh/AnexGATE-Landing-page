/** A validation message under a field. */
export default function FieldError({ message, id }: { message?: string; id?: string }) {
  if (!message) return null;
  return (
    <small className="text-danger field-error" id={id} role="alert">
      {message}
    </small>
  );
}
