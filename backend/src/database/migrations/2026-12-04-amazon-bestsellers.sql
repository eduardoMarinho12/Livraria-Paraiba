BEGIN;

-- Insere categorias novas sem alterar as categorias existentes.
INSERT INTO categorias (nome, descricao) VALUES ('Suspense', 'undefined') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Romance', 'undefined') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Infantil', 'Livros infantis e juvenis') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Religião e Espiritualidade', 'Espiritualidade, religião e práticas devocionais') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Filosofia', 'Filosofia e pensamento') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Ficção', 'Romances e narrativas ficcionais') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Passatempos', 'Jogos, enigmas e atividades') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Desenvolvimento Pessoal', 'Hábitos e desenvolvimento pessoal') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Fantasia', 'undefined') ON CONFLICT (nome) DO NOTHING;
INSERT INTO categorias (nome, descricao) VALUES ('Família', 'Memórias e histórias de família') ON CONFLICT (nome) DO NOTHING;

-- Evita duplicatas por título, ignorando caixa e espaços nas pontas.
WITH novos (nome, descricao, preco, imagem, categoria_nome) AS (
VALUES
  ('O massacre da família Hope', 'Uma jovem sobrevivente de um massacre familiar relembra os acontecimentos de décadas atrás, enquanto uma cuidadora tenta descobrir o que realmente ocorreu. Autor: Riley Sager. Ranking Amazon Brasil consultado em 04/12/2026 (posição 1).', 49.78, '/covers/amazon-8551009834.jpg', 'Suspense'),
  ('A cabeça do santo', 'Samuel chega a uma pequena cidade do Ceará e encontra abrigo na cabeça de uma estátua inacabada de santo. Lá, descobre que consegue ouvir as preces de quem visita o monumento. Autor: Socorro Acioli. Ranking Amazon Brasil consultado em 04/12/2026 (posição 2).', 46.09, '/covers/amazon-8535923691.jpg', 'Romance'),
  ('Bluey Pequena Biblioteca da Bluey - Box com 4 livrinhos', 'Box com quatro livrinhos ilustrados para acompanhar Bluey, Bingo e sua família em brincadeiras e aventuras do cotidiano. Autor: On Line Editora. Ranking Amazon Brasil consultado em 04/12/2026 (posição 3).', 16.54, '/covers/amazon-6561263022.jpg', 'Infantil'),
  ('Confissões de Santo Agostinho - Edição de Luxo Almofadada', 'Relato autobiográfico em que Agostinho revisita sua juventude, sua busca espiritual e sua conversão, refletindo sobre fé, memória e vida interior. Autor: Santo Agostinho. Ranking Amazon Brasil consultado em 04/12/2026 (posição 4).', 24.45, '/covers/amazon-6584956393.jpg', 'Religião e Espiritualidade'),
  ('Nunca minta', 'Durante uma nevasca, um casal visita uma mansão isolada e encontra pistas sobre o desaparecimento da antiga proprietária, uma psiquiatra. Autor: Freida McFadden. Ranking Amazon Brasil consultado em 04/12/2026 (posição 6).', 35.15, '/covers/amazon-8501923281.jpg', 'Suspense'),
  ('Quando', 'Uma narrativa sobre maternidade, escolhas e as consequências de um gesto violento que atravessam a vida de uma família ao longo dos anos. Autor: Carla Madeira. Ranking Amazon Brasil consultado em 04/12/2026 (posição 7).', 43.00, '/covers/amazon-8501926949.jpg', 'Romance'),
  ('Biblioteca Estoica: Grandes Mestres Volume I - Box com 4 Livros', 'Box com quatro livros de grandes pensadores estoicos e reflexões sobre virtude, autocontrole e como lidar com as adversidades. Autor: vários autores. Ranking Amazon Brasil consultado em 04/12/2026 (posição 8).', 32.63, '/covers/amazon-6580921609.jpg', 'Filosofia'),
  ('De quanta terra precisa um homem? e outras histórias', 'Coletânea de histórias de Liev Tolstói, incluindo o conto de um camponês cuja ambição por mais terras o conduz a uma escolha decisiva. Autor: Liev Tolstói. Ranking Amazon Brasil consultado em 04/12/2026 (posição 10).', 14.61, '/covers/amazon-6555522372.jpg', 'Ficção'),
  ('A Arte da Guerra - Sun Tzu', 'Tratado clássico sobre estratégia, planejamento e liderança, com ensinamentos que atravessaram séculos. Autor: Sun Tzu. Ranking Amazon Brasil consultado em 04/12/2026 (posição 11).', 13.94, '/covers/amazon-6584956237.jpg', 'Filosofia'),
  ('A Morte de Ivan Ilitch (2 ed.)', 'Ao adoecer, o funcionário Ivan Ilitch passa a rever sua trajetória e a confrontar a própria mortalidade e as convenções de sua vida. Autor: Liev Tolstói. Ranking Amazon Brasil consultado em 04/12/2026 (posição 13).', 13.90, '/covers/amazon-655552894X.jpg', 'Ficção'),
  ('Verity', 'Uma escritora contratada para terminar a série de uma autora famosa encontra um manuscrito que revela segredos perturbadores. Autor: Colleen Hoover. Ranking Amazon Brasil consultado em 04/12/2026 (posição 14).', 38.61, '/covers/amazon-8501117846.jpg', 'Suspense'),
  ('Murdoku: 80 mistérios para resolver usando a lógica', 'Desafios de lógica em formato de mistério: use pistas e raciocínio para preencher os quadros e solucionar cada caso. Autor: Manuel Garand. Ranking Amazon Brasil consultado em 04/12/2026 (posição 15).', 42.65, '/covers/amazon-8543111536.jpg', 'Passatempos'),
  ('Confiando em nós dois', 'Julia muda de cidade e encontra em Damion, seu vizinho, uma ajuda inesperada — e segredos ligados à herança que recebeu. Autor: Lynn Painter. Ranking Amazon Brasil consultado em 04/12/2026 (posição 16).', 50.01, '/covers/amazon-8551018515.jpg', 'Romance'),
  ('A Biblioteca da Meia-Noite: 1', 'Nora chega a uma biblioteca entre a vida e a morte, onde cada livro mostra uma versão diferente da vida que poderia ter vivido. Autor: Matt Haig. Ranking Amazon Brasil consultado em 04/12/2026 (posição 17).', 38.07, '/covers/amazon-6558380544.jpg', 'Ficção'),
  ('Tudo é rio', 'Dalva, Venâncio e Lucy formam um triângulo atravessado por desejo, violência, perda e a possibilidade do perdão. Autor: Carla Madeira. Ranking Amazon Brasil consultado em 04/12/2026 (posição 18).', 41.83, '/covers/amazon-6555871784.jpg', 'Romance'),
  ('A paciente silenciosa', 'A pintora Alicia Berenson é encontrada ao lado do marido morto e, desde então, não pronuncia uma palavra. O psicoterapeuta Theo Faber tenta descobrir o motivo. Autor: Alex Michaelides. Ranking Amazon Brasil consultado em 04/12/2026 (posição 19).', 38.44, '/covers/amazon-8501116432.jpg', 'Suspense'),
  ('A psicologia financeira: lições atemporais sobre fortuna, ganância e felicidade', 'Ensaios sobre como emoções, hábitos e decisões influenciam a relação das pessoas com dinheiro, riqueza e risco. Autor: Morgan Housel. Ranking Amazon Brasil consultado em 04/12/2026 (posição 20).', 33.60, '/covers/amazon-6555111100.jpg', 'Desenvolvimento Pessoal'),
  ('365 Hábitos Simples e Poderosos', 'Uma proposta de pequenas práticas e reflexões diárias para cultivar hábitos positivos ao longo do ano. Autor: Paulo Houch. Ranking Amazon Brasil consultado em 04/12/2026 (posição 21).', 14.10, '/covers/amazon-6560950700.jpg', 'Desenvolvimento Pessoal'),
  ('Oração para Desaparecer', 'Uma mulher é desenterrada em Portugal sem memória de seu passado e precisa reconstruir sua história em uma nova comunidade. Autor: Socorro Acioli. Ranking Amazon Brasil consultado em 04/12/2026 (posição 22).', 47.73, '/covers/amazon-6559215709.jpg', 'Ficção'),
  ('Bons tempos: Yesteryear', 'Uma sátira sobre uma influenciadora que vende uma imagem idealizada de vida tradicional e se vê diante de uma realidade muito diferente. Autor: Caro Claire Burke. Ranking Amazon Brasil consultado em 04/12/2026 (posição 24).', 44.50, '/covers/amazon-6555327073.jpg', 'Ficção'),
  ('Jantar secreto', 'Quatro amigos brasileiros, endividados no Rio de Janeiro, organizam jantares clandestinos que saem do controle. Autor: Raphael Montes. Ranking Amazon Brasil consultado em 04/12/2026 (posição 25).', 41.90, '/covers/amazon-8535928359.jpg', 'Suspense'),
  ('Abigail', 'Abigail adora contar tudo ao seu redor, mas os animais que tenta contar não param quietos. Um livro ilustrado sobre números e observação. Autora: Catherine Rayner. Ranking Amazon Brasil consultado em 04/12/2026 (posição 26).', 19.00, '/covers/amazon-853805287X.jpg', 'Infantil'),
  ('DEVOCIONAL MULHERES 2027', 'Leituras e reflexões devocionais diárias voltadas ao público feminino para acompanhar o ano de 2027. Autora: Viviane Martinello. Ranking Amazon Brasil consultado em 04/12/2026 (posição 27).', 55.90, '/covers/amazon-6555849932.jpg', 'Religião e Espiritualidade'),
  ('Cartas de um diabo a seu aprendiz', 'Por meio de cartas fictícias entre um demônio experiente e seu aprendiz, C. S. Lewis reflete com humor sobre tentação e escolhas humanas. Autor: C. S. Lewis. Ranking Amazon Brasil consultado em 04/12/2026 (posição 28).', 39.49, '/covers/amazon-857860184X.jpg', 'Religião e Espiritualidade'),
  ('Melhor do que nos filmes', 'Liz planeja conquistar seu antigo crush com a ajuda de Wes, o vizinho que conhece desde a infância; os planos logo ficam mais complicados. Autora: Lynn Painter. Ranking Amazon Brasil consultado em 04/12/2026 (posição 29).', 49.78, '/covers/amazon-6555607289.jpg', 'Romance'),
  ('Amanhecer na colheita', 'Prequel de Jogos Vorazes que acompanha Haymitch Abernathy durante os Jogos Vorazes do Segundo Massacre Quaternário. Autora: Suzanne Collins. Ranking Amazon Brasil consultado em 04/12/2026 (posição 31).', 67.92, '/covers/amazon-6555325208.jpg', 'Fantasia'),
  ('Eu duvido você terminar este livro', 'Livro interativo com tarefas criativas e desafios que convidam o leitor a escrever, desenhar e experimentar diferentes ideias. Autora: Giuliana Mafra. Ranking Amazon Brasil consultado em 04/12/2026 (posição 32).', 39.80, '/covers/amazon-8542243161.jpg', 'Passatempos'),
  ('A estranha na cama', 'Um casal decide convidar uma terceira pessoa para a relação; o encontro toma um rumo sombrio e desencadeia um crime. Autor: Raphael Montes. Ranking Amazon Brasil consultado em 04/12/2026 (posição 33).', 45.50, '/covers/amazon-8535947906.jpg', 'Suspense'),
  ('Mãe, me conta a sua história? (Tesouros de família): Um livro para dar e receber de volta', 'Diário guiado para registrar lembranças, histórias e momentos importantes da vida da mãe e criar uma recordação compartilhada. Autora: Elma van Vliet. Ranking Amazon Brasil consultado em 04/12/2026 (posição 34).', 59.90, '/covers/amazon-8543106702.jpg', 'Família'),
  ('Canção para ninar menino grande', 'A trajetória de Fio Jasmim é contada pelas mulheres que cruzam sua vida, em uma narrativa sobre afetos, desigualdade e masculinidade. Autora: Conceição Evaristo. Ranking Amazon Brasil consultado em 04/12/2026 (posição 35).', 29.40, '/covers/amazon-6556020885.jpg', 'Romance')
), inseridos AS (
  INSERT INTO produtos (nome, descricao, preco, quantidade, imagem, categoria_id)
  SELECT n.nome, n.descricao, n.preco, 5, n.imagem, c.id
  FROM novos n
  JOIN categorias c ON c.nome = n.categoria_nome
  WHERE NOT EXISTS (
    SELECT 1 FROM produtos p WHERE lower(trim(p.nome)) = lower(trim(n.nome))
  )
  RETURNING id, nome
)
SELECT count(*) AS livros_adicionados FROM inseridos;

COMMIT;
