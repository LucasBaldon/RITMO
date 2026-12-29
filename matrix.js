() => {
  let total = 0,
    erros = [];
  for (let d = 2; d <= 6; d++) {
    $("dias").value = d;
    opcoes();
    for (const { value: id } of $("div").options)
      for (let n = 1; n <= 3; n++)
        for (let o = 0; o <= 3; o++)
          for (const modo of ["misto", "livre", "maq", "cal"])
            for (const t of [30, 45, 60, 90, 120]) {
              const plano = montar(
                id === "0" ? (n === 1 ? (d >= 4 ? 4 : 2) : d) : id,
                d,
                n,
                o,
                t,
                modo,
              );
              total++;
              for (const s of plano)
                if (
                  !s.itens.length ||
                  !(s.tempo + 60 * s.cardio <= 60 * t) ||
                  s.itens.some((x) => !D.ex[x[0]] || x[1] < 1) ||
                  new Set(s.itens.map((x) => x[0])).size !== s.itens.length
                )
                  erros.push([
                    d,
                    id,
                    n,
                    o,
                    modo,
                    t,
                    s.nome,
                    s.tempo,
                    s.cardio,
                    s.itens.length,
                  ]);
            }
  }
  return [total, erros.length, erros.slice(0, 2)];
}
