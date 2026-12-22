/** Sky, sea, sun and a sail behind a `.shore` block. The dusk layers fade in under `.scene-dusk`. */
export function SeaView() {
  return (
    <div className="view" aria-hidden>
      <span className="sky" />
      <span className="sky dusk" />
      <span className="sun" />
      <span className="coast" />
      <span className="water" />
      <span className="water dusk" />
      <span className="ripples" />
      <span className="glitter" />
      <span className="boat" />
    </div>
  );
}
