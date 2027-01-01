// Native details controls retain their keyboard behaviour and stay open until closed.
{
  const rest = () => document.documentElement.classList.toggle('rest', scrollY < 1);
  rest();
  addEventListener('scroll', rest, { passive: true });
}
