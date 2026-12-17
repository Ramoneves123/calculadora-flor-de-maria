import React, { useState, useEffect, useMemo } from "react";

// =====================================================================
// BASE DE DADOS — extraída automaticamente das suas planilhas
// =====================================================================

// [código, dimensões, sacolas por folha 66x96cm]
// Modelos: cada um tem código, dimensões, quantas sacolas saem por folha
// (embutido no número do código: SP 3007 = 3 sacolas, SP 4003 = 4, SM 1008 = 1),
// e se usa folha 64x88 (aproveitamento) em vez da 66x96 (padrão).
const MODELOS_BASE = [
  // [code, dim, sacolasPorFolha, usaFolha64, markupProprio, tiragemMinChapa]
  // markupProprio: null = usa markup padrão (3x). Número = substitui o padrão.
  // tiragemMinChapa: null = chapa dilui pela tiragem real.
  //                  Número = chapa nunca dilui abaixo dessa quantidade
  //                  (ex: 500 significa que se qty=1000, calc usa 500).
  ["SP 9001",         "09x13x04",     9,   false, null, 500],
  ["SP 8000",         "10x14x05",     8,   false, null, 500],
  ["SP 7002",         "12x12x05",     7,   false, null, 500],
  ["SP 5000",         "11x19x05",     5,   false, null, 500],
  ["SP 4003",         "13x18x06",     4,   false, null, null],
  ["SP 4004",         "18x17x08",     4,   false, null, null],
  ["SP 4005",         "24x16x6,5",    4,   false, null, null],
  ["SP 3006",         "18x25x07",     3,   false, null, null],
  ["SP 3007",         "22x24x8,5",    3,   false, null, null],
  ["SAT 03",          "24,5x22x07",   3,   false, null, null],
  ["SP 2000",         "18x25x14",     2,   false, null, null],
  ["SM 2009",         "33x23x11",     2,   false, null, null],
  ["SM 2009 PLUS",    "35,5x23x11",   2,   false, null, null],
  ["SAT 01",          "20x31x11",     2,   false, null, null],
  ["SAT 02",          "22x37x12,5",   1,   true,  null, null],
  ["SM 1008",         "25x32x12",     1,   true,  null, null],
  ["SM 1008 PLUS",    "26x36x14",     1,   true,  null, null],
  ["SM 1008 B",       "25x32x12",     1,   true,  null, null],
  ["SM 1008 B PLUS",  "27,5x36x13,2", 1,   true,  null, null],
  ["SM 1008 B PLUS 2","27,5x36x13,3", 1,   true,  null, null],
  ["SAT 04",          "30,5x26,5x22", 1,   true,  null, null],
  ["SM 1010",         "35x30x11",     1,   true,  null, null],
  ["SG 1011",         "29x40x14",     1,   false, null, null],
  ["VINHO 01",        "15x40x11",     1,   true,  null, null],
  ["VINHO 02",        "21x40x11",     1,   true,  null, null],
  ["SG 15013",        "41,5x36x12",   1,   false, null, null],
  ["SAT 05",          "32x42x17",     0.5, true,  2.4,  null],
  ["SAT 06",          "45x40,5x13",   0.5, true,  2.4,  null],
];

// Logo da empresa (pétalas brancas extraídas, fundo transparente)
const LOGO_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAABCGlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGA8wQAELAYMDLl5JUVB7k4KEZFRCuwPGBiBEAwSk4sLGHADoKpv1yBqL+viUYcLcKakFicD6Q9ArFIEtBxopAiQLZIOYWuA2EkQtg2IXV5SUAJkB4DYRSFBzkB2CpCtkY7ETkJiJxcUgdT3ANk2uTmlyQh3M/Ck5oUGA2kOIJZhKGYIYnBncAL5H6IkfxEDg8VXBgbmCQixpJkMDNtbGRgkbiHEVBYwMPC3MDBsO48QQ4RJQWJRIliIBYiZ0tIYGD4tZ2DgjWRgEL7AwMAVDQsIHG5TALvNnSEfCNMZchhSgSKeDHkMyQx6QJYRgwGDIYMZAKbWPz9HbOBQAAAQu0lEQVR42u1dd7BcVRn/fbv7XkIkoSQQupTQQxecoDSVLooUnaGELuCAiDCRIqJGRIokI+AMoKDADCggKE0wFCEUAUUEZAAFpASGhBDSeHlbfv6x30e+nNzdvfve7tvyzjdz52655dxzfucrv/Odc4XkZwF8BEAAEFGGg1hbjwXJMbE+hqeQXCUHYATJTNQAw1IDjMgBoIiUSIqIRAAMj54vIkJqz48yjCUCIAIgSgRAlAiAKBEAUSIAokQARIkAiBIBECUCIEoEQJQIgCgRAFEiAKJEAESJAIjSfZKLVVCfkBTtOKVuyKCKAKiv8TMiUgJQjCZg+DV+VnMnsyTPJXmhgaLTH2ycU20d30jNeA6SOd1vRfJxluV2u2eHmjGQHN9VJkBEis1ofBEpkDwYwHUARqsJWGS3jSagxWh22zSS4/VzpoGNfyqAW7XxlwDIAih1i23raBNgKpjkKaqar2qEanZq/zy9boFkkWQ+uE+uEzuNmYCOBoDr+WNJziHZrw20lf6eHWTjn6ONnSdZcp9Jclo3AKDTTUBWY/FvAhirajkH4IcDjdGd2p8C4AIABVX5YQeZG01Ae2iAEST/oz3U1HSR5Nb1mgLX8492at96PgMNcGbUAK2PywlgEoCNUJ7saM5ZBsBZA+z5ewO4Vj39TBUv/81IBLU46tP9Qdr45pVn9ftBJNcXkWKtiEAZvgLJzQDc7K4vVersfTu9CVotSzLntmwEwPIxf0Eb9kvaUBnXcEUAIwCcWOs5VR0KyVEAfg9gZadFljtcfyeA9xoBgKDBMyJCESmKSMFtTaOeO5IIcpz8xrox6K3WeIeTnCoii6tMf8+olrgYwFbq9NWql7mDBYD2ahGRAtzYAsnVAWwOYCKAdXR7A8D5+szRCXTO2mHOWQulqPv9KjmDjkPYPXDwKond5+8DqTPt7bngtx6Su5D8CcmHSH6YcN9bGulwdhMV/JkqvbCkWuGrAO4J7blWAkn2ALg88Csq1p3uX3T+RiGNxtLeXrTjSU4CcAiA/QFsmlD2kjNFFzXD3+hYE+Acvs2rNJx58Hs4D9+bgaz+9i1Vt4U66uPptKZK/ZWSfl8bwKEAjgCwQwCsovNlzM/oBfCgiDyjZq/YDHXaMhOgzk9moGqM5EuBug+lpP9t6RvEMYgrknzLHVdLjBPYqRrHQDLj/yO5LcmrSM4NrpWvcl8zN7vUy2fUYwLawgeoZxjXFX41kvOChmEF0uaowHew/fFVfIhKPsWbJEdWqrOg4SeRvC3wLfIpwGbl+UOjG78tiCDXA/cluYGGPUz5oFbpYwCsmPKW2wffi1oJJ9dhV0t67AwR6XNElO/1ohHFZiRvBPCY8hQ5VfHUz5kafoagPNx8hvkq3cYDWOWdAuAFkpeSXF0rr5Y2sP/GOdJHahy7ydJ2+qThtgewnXPm0tSVALitAitpdn6K+giHG9gcS5lGyxkDebaIvK5haqmZvXHITYBTwdc5tfc2yW+EDlSV0G3PFOrbVO0LTu316P4HKUM/u06J5P9IrmAaLHiWDUk+mGB+6hF7lgcaGfa1nQlw8q72jj4AawO4meQ1JEda/l2DtNdK6lH7CGLXlKGfDyl/LSIfmwYLxg/+BmAPjSY4gAjL7jEPwHHaSE1POmkHAIhWVkkr73gAM0iubSZhMIyx8xdW0ZCsqE7cJnXE/hkACwFcYw3jGv8EAH9Wk1TUZ6lXm9LF/MeKyBtNV/0tBoA5NW+6Rsho5eUBfA7AoyQ3bgAIAKAn6JGr65YGAGaTLxWRd80X0MY/CcDVjrQZaDmNg/iRiNyu4Bqa1PMW+QAWj0+sEMKZ/ZxFckJg+22/c40Q0P+3UEkYOHtdTHG+2eRXSY5ST99s/iFVcgbqkX7d32x2v9lt0Q4+gGmANwDMTqA5LWxaE8ADJDd1msCOe8+xZ7XCpEUAFgS9upCijKaajxaRxdrDiyTXRzlD2Oy2DKLn9wB4BMBk7RjFoZxx1BIAqAOVEZGFAF4KnDO40KwIYD0Ad5Ac7SocAOagdlqWVeTcAACz9XxWOc/s+Wki8piCzxrn58pBlAZRh6b2nwVwoIj0W90MZVu00gm0e89M0AAeBAUAPlHDhoPnK3hYxVu2XvyKEU0asy8G8LiCqZBg882Lv1BErjC1r5HJRAAHNsjmPw9gHxH50A1xY7gAwBp8Ro2y5LTC9lMnqahq086VGj1ZADyU4PBd7BzEvAvfjLA5U0TOUcAU3Ln7a1lLA1T9eX2mZwB8UUTe90RSK2jZlo4FkByp/HqtQR1zDD/v6OQJ6oQlOWKWJPoxyXUD59P2x5NcEJz3SNIAjHP+pgXlSSv+nPtIrhzeYyipeHMCWz0aaJV6RQr2rOBYvV4XDVymvy8JsoL7gvz9bIVIZEOSx5I8Wd+fhArHW1mnDgAAnq282l2rZWMx7QIAa4TtUg7JWqV/x2hdTQu/o8LxM5S6zVQYucskVU6F38PwMy2FnHeh6InV7jHsABCA4P6U3H6J5LskR/uGJXkEydtJvkLyaZJnk+yt9WwW26fJvnUguMVpnUqmxz/Hw36eQqvT79oNAFapX0g5Nm//T/aquYrqlkZWnAJmJZJPBcAsJGiw15QqRqvsfdsDIABBGi1gDt+9rgdbanXWNVRTGDVXeSuS/AXJD4LyLdBRwWOUu2i5yq8GACE5TkTmtPKtYRoGFUlui/JYuo0NSJXQ7n0AE0RkgS/7UDxHcL/VAWwDYJQyjv8WkVnhs6GNxL01rHkaQHum3ySlFvhZwJFXC6s2bYQ37cf36zwnW+2/dk21b6kJcLNglqkgV2k9JGemDAs3TAMAZ7ur5vANAjxZt7X9bKumzwvQSl3P/VQCMEdEFoXqUCssYxSsiORJHgrgSb1G3jF/RtUKgNcAvJkmZ07VNZO0lJqeXgC9OjZRl+i1O3fVsEZrAO0RPSSfUzW+RLe3ST6rIdS5mtK1aoJ2sJStLQKGMB8s1HBkrR7skD5W77umN0/6+WBNLz+gnTz1jjUBzpZPTuHRzyZ5F8njrHGM4NH9egkkT5+bm19L9Rvjdqae+339bvzAJe66u0YAND6s+6Nz6EouXk7KjZ9L8lckd0i43s66XMvpOoU7lePnHnSm3vcJ99vpDqB5kpsExFQ4TVsiAOqLAITkOJ15U0kTJLFmRZI3ukyg3EAct0D924ycD0mO0UklixynMJvkSo5ezkQN0DiKdwclR2px/aUACPNJftv7BjaHvs77bxREE2NJHuXMSUln5UoQlYwjuYcOFE11EYdEAKS/kdngfZ0Dl2YOnm+w31ivrKeM7iFXVTDZNceoE1oguTjwDXp0yvmdAcPXp1pDIgAGDoKvuR6ediJmmDCZHaAWutYld4oO/XqwrUtyffURvCzR/Ze7yUEcciLIgeAA1+vSjqdbI5xWbyO4OYgrkLyc5EH6fTzJf2qyyPF67BPufn0u3JzitINEAAweBJNIvlPnmHpRnckVBquG3cOPIrme8xNC+nkRySOSnqPTncSWUcEOBJ9WxyvJ+atmElKHgAmaIOdDvIB8Gq8rjZrzeb0jjSboNj6JXo4AGDhHkCP5U+cPVMrtM+5gvjGHjShrOD6gWmBflz94jk4G7dP7z1N2c7otEBE1wCBDRGcS/pow0JMPCKNzh8oRIzklhVl6kuRunagJ2iIhJBxOJfkVpYUXJUydutgTTM0CpZkJks8r+PocEEMzNVPHKyIAGsEauu/r67y7Kbpm7+ZD5KSK8wleqtDz5ytI9w/P61QAtDwjSAuT1a0kIvmEY3pRnpZVHKIyjUd5/eHRAFZDeSj5AwAvishbvhI78c1hQ5IRlFLdSqVoQcO0kUnIHcJyrqIaqTeIGnq6xQnMDfFN7X17Np8eJNcAsDWAbXW/FoDxAD6F8kzcd1CeA/gnEbnbI7hZ4NQ5gGcBmIryNK6FJB8DcKWI3Knlartcv4E+cLOp4KTlUbfVV7E8SvKjOmbY3KSzgjLNanzdr+YYyJC2foDkdkMVkXQTEziK5JE6SaJUYQZNPpje5fMHjKX7rieVmgBWo45fDSZ/+GHrPn2RVFMjk44GgLvJGJKnugr1gzD1rK5hDfDIQNjAeogqbdTdgomjVt5+V+ZpnQiCoUgIMZZtHMmXg2HV/gEuqWLTwp5utslyn9cmeWuFMQvTBpc2E5AdrQG0N+2uy6X2JWiAvGvYWuMAdv61zTQBut+P5EUk99TvW5A8i+S9OvdwvpZnoZZ/r07yCVrlA2xJ8seaGVwtIygfbIUgb3AzBVZvI1+p4sYoTgjKdX2CiRivOQTr6LZKJ5FCQ50Qkgm4f9Eo4GSSNyjturCGBlhE8m6dOlbVgx+E42dm62WncUz1X63HdnT831Im0CaA6HIr4X9rAdgA5bX71gWwgv7Vh/IEkOd18UQ7fhKA3VFeXXQegLtE5Ml6n8HH8qoBSgD+BWBLLJ2DaCt5fV1EblHTY5NTPrlUJzGCLWUCXU+rW3Xrq1UerqAlTg3tsK3bnzRly3P/QdmmBckqFo7O0mnhmU7PDGq3wSAJ5tf516X1uEkc3wsWd8wH/MASl8RRaZUPCQifQ9Wpe84GeDQvYHEQohoYLuhkAqgtAVAritDP04PkkEqrgtviTgaaHUjeTPJ3JDf20YN69sUgRN1G/zsjyEcs6Tav01+23REAqND4lfgDSzVfTHIN93B7atIn3Zs+1nDXvcQ1sjX0ba4MNwb3zTebiYwAWL7xr0ixVoA13nR3/gZujKHfcQhT3X3ud6Gn9fCFuuCDhXtXB/cpadSSjRqgeYUzFX1Zjcb38wbu0fUGwwWn8sGyMjPcfZ4NzIft9w7KcZQuSuV9jx072Rdo25dH26qc+pKn07H82gAmNgzbA+AmlN8NmNdh3H0A7Imla/2aSPB9vt1W97ZS50Q7XsvzW5Rf8XYVgCV6jQPdNTta2mnhIlusYQKAKxMa0BZisDV68wCmiMhhWHa937Ow/GIQtkDEO+631wMAmKzoYnsb958lIic5IKwagKajQ4K2MAFmV918gXxAD3u5l+T2PtbXzxMrjC3Y+Se5+50a/Gf780InLyGBtWsmhuTapED2+pVjlOHrx9J3/FjFLwHwFwDTReQBz+S5xtpPtZp/C6gtAP0xgLvdbWfocdlaWtGWgQleAdsVkmsTNBY1EfOX+nOvqtd3ALwA4D4A94rIK74HuoYwNb5LBX8hB+BWEXnLXjohIi+R/AeAHbHsGj99lcrashW9uxkA1sOUvDkD5ezbOSi/UOoNXdvfq95leqB7WWMvyhy+78XG5/cDuMAtKGXLvV8PYCcs++7B1zCcpN2ZLT9ho9L/ul/HET9VKVxnA1fS1UFK7pxtusHOdxwP4CZw5lxalqQBiO63qpCx85xyBOG6hBbnn+9AM5vkmHbuEF1PBA0ketD9bgE1XNQ8gi2TerQblRytizqT5IPd3vvbmggapIx0Tp/Z+cki8mLSK1nUsxcRWQBgsv7833bjR4aFE9goXxJL3+OTBXCciNxmIWYF59OInpkkDw6cx+gEdpgJ2MsN6x4Zkjlp/Ihh1OZdaQL6ATwFYDcRuaFaz0+K7ztloeeoASo/x4hQK0QZRhpARJaYOu8mqrbZ0nUqrxvp2giAKBEAUSIAokQARIkAiBIBECUCIEoEQJQIgCgRAFEiAKJEAESJAIgSARAlAiBKBECUCIAoEQBRIgCi1BbJYDhNgogSCv8P1OFGdnhSXYEAAAAASUVORK5CYII=";

// Papéis: cada um tem preço da folha 66x96 (padrão) e folha 64x88 (aproveitamento)
const PAPEIS_BASE = [
  // [id, nome, folha66, folha64]
  ["offset_120", "Offset 120g",       0.96, 0.67],
  ["offset_150", "Offset 150g",       1.01, 0.92],
  ["offset_180", "Offset 180g",       1.25, 1.11],
  ["offset_240", "Offset 240g",       1.65, 1.48],
  ["kraft_110",  "Kraft 110g",        0.49, 0.44],
  ["kraft_140",  "Kraft 140g",        0.62, 0.55],
  ["kraft_180",  "Kraft 180g",        0.80, 0.71],
  ["kraft_200",  "Kraft 200g",        0.89, 0.79],
  ["eco_120",    "Ecomillenium 120g", 0.72, 0.64],
  ["eco_150",    "Ecomillenium 150g", 0.86, 0.79],
  ["eco_180",    "Ecomillenium 180g", 1.03, 0.95],
  ["eco_240",    "Ecomillenium 240g", 1.39, 1.28],
];

// Alças: cada uma tem `custo` (R$ por sacola, com markup já aplicado se for o caso).
// Opcionalmente, `precoMilheiro` (R$ por mil unidades) — quando preenchido,
// o custo por sacola é derivado automaticamente: (milheiro / 1000) × 2 alças.
const ALCAS_BASE = [
  ["cordao", "Cordão", 0.46, null],
  ["gorgurao", "Gorgurão", 0.72, null],
  ["cetim", "Cetim", 0.88, null],
  ["torcida_parda", "Torcida Parda", 0.23, null],
  ["torcida_branca", "Torcida Branca", 0.30, null],
  ["torcida_preta", "Torcida Preta", 0.34, null],
  ["sem_alca", "Sem alça", 0, null],
];

const ALCAS_POR_SACOLA = 2;

// Custo unitário de laminação (fosca ou brilhosa) — varia por modelo
const LAMINACAO_BASE = {
  "SP 9001": 0.13, "SP 8000": 0.19, "SP 7002": 0.16, "SP 5000": 0.20,
  "SP 4003": 0.24, "SP 4004": 0.33, "SP 4005": 0.39, "SP 3006": 0.45,
  "SP 3007": 0.55, "SAT 03": 0.57, "SP 2000": 0.54, "SM 2009": 0.79,
  "SM 2009 PLUS": 0.84, "SAT 01": 0.71, "SAT 02": 0.87, "SM 1008": 0.85,
  "SM 1008 PLUS": 0.99, "SM 1008 B": 1.49, "SM 1008 B PLUS": 1.49,
  "SM 1008 B PLUS 2": null, "SAT 04": 0.95, "SM 1010": 1.05,
  "SG 1011": 1.34, "VINHO 01": 0.82, "VINHO 02": 1.01, "SG 15013": 1.34,
  "SAT 05": 1.52, "SAT 06": 1.81,
};

// Faixas de quantidade
const FAIXAS = [
  { key: "q300",  label: "300 a 499 un.",     min: 300,  max: 499 },
  { key: "q500",  label: "500 a 999 un.",     min: 500,  max: 999 },
  { key: "q1000", label: "1.000 a 4.999 un.", min: 1000, max: 4999 },
  { key: "q5000", label: "5.000+ un.",        min: 5000, max: 999999 },
];

// Tabela Nova Clicheria — chapa de hot stamping em zinco 3,0mm
// (soma 0,5cm de borda em cada lado e arredonda para inteiro pra baixo)
const HOT_CHAPA_FAIXAS_BASE = [
  { ate: 20,   preco: 90,  porCm2: null },
  { ate: 40,   preco: 105, porCm2: null },
  { ate: 60,   preco: 120, porCm2: null },
  { ate: 80,   preco: 135, porCm2: null },
  { ate: 100,  preco: 150, porCm2: null },
  { ate: null, preco: null, porCm2: 1.50 }, // acima de 100 cm²
];

// =====================================================================
// MODELOS DE PLÁSTICO — extraídos da TABELAS_FLOR__PLASTICO.xlsx
// =====================================================================

const PLASTIC_CATEGORIAS_BASE = [
  {
    id: "camiseta_hd_branca",
    nome: "Camiseta — HD Branca",
    faixas: [
      { min: 1000, max: 1999,   label: "1.000 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: ["Branca"],
    observacoes: [],
    modelos: [
      { code: "PAC 24",   dim: "24X34X0,3 - 2KG",   precos: [0.4575, 0.3192, 0.2829] },
      { code: "PAC 20",   dim: "30X40X0,4 - 3KG",   precos: [0.5375, 0.396, 0.3565] },
      { code: "PAC 16",   dim: "35X45X0,4",         precos: [0.645, 0.4512, 0.4094] },
      { code: "PAC 12",   dim: "40X50X0,4 - 7KG",   precos: [0.8, 0.6, 0.552] },
      { code: "PAC 09",   dim: "45X60X0,4 - 10KG",  precos: [1, 0.792, 0.736] },
      { code: "PAC 04",   dim: "50X60X0,4",         precos: [1.15, 0.936, 0.874] },
      { code: "PAC 03",   dim: "50X70X0,4 - 20KG",  precos: [1.3, 1.08, 1.012] },
      { code: "PAC 01",   dim: "60X80X0,6 - 30KG",  precos: [1.625, 1.392, 1.311] },
      { code: "PAC 07-B", dim: "70X90X0,70",        precos: [2.225, 2.136, 2.047] },
      { code: "PAC 08-B", dim: "90X100X0,70",       precos: [3.05, 2.76, 2.622] },
    ],
  },
  {
    id: "camiseta_hd_colorida",
    nome: "Camiseta — HD Colorida/Transparente",
    faixas: [
      { min: 1000, max: 1999,   label: "1.000 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: ["Prata", "Ouro", "Azul", "Roxo", "Vermelho", "Laranja", "Amarelo", "Verde Água", "Verde Limão", "Marrom", "Verde Bandeira", "Rosa", "Rosa Neon", "Rosa Bebê", "Transparente"],
    observacoes: [
      "Tamanhos 70x90 e 90x100 disponíveis nas cores: Amarelo, Transparente, Rosa, Azul, Vermelho e Prata.",
    ],
    modelos: [
      { code: "PAC 24",   dim: "24X34X0,3 - 2KG (só preto)",       precos: [0.485, 0.3456, 0.3082] },
      { code: "PAC 20",   dim: "30X40X0,4 - 3KG",                  precos: [0.575, 0.432, 0.391] },
      { code: "PAC 16",   dim: "35X45X0,4 (só amarelo)",           precos: [0.6875, 0.492, 0.4485] },
      { code: "PAC 12",   dim: "40X50X0,4 - 7KG",                  precos: [0.875, 0.672, 0.621] },
      { code: "PAC 09",   dim: "45X60X0,4 - 10KG",                 precos: [1.11, 0.8976, 0.8372] },
      { code: "PAC 04",   dim: "50X60X0,4 (só preto)",             precos: [1.275, 1.056, 0.989] },
      { code: "PAC 03",   dim: "50X70X0,4 - 20KG",                 precos: [1.45, 1.224, 1.15] },
      { code: "PAC 01",   dim: "60X80X0,6 - 30KG",                 precos: [1.925, 1.68, 1.587] },
      { code: "PAC 07-B", dim: "70X90X0,70",                       precos: [2.575, 2.304, 2.185] },
      { code: "PAC 08-B", dim: "90X100X0,70",                      precos: [3.75, 3.432, 3.266] },
    ],
  },
  {
    id: "camiseta_bd",
    nome: "Camiseta — BD",
    faixas: [
      { min: 1000, max: 1999,   label: "1.000 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: ["Prata", "Ouro", "Azul", "Roxo", "Vermelho", "Laranja", "Amarelo", "Verde Água", "Verde Limão", "Branco", "Preto", "Rosa", "Cobre", "Salmão", "Transparente", "Creme", "Verde Bandeira"],
    observacoes: [
      "A medida 25x30x0,10 está disponível nas cores: Branca, Prata, Preta, Amarela, Azul, Rosa, Vermelha, Ouro e Transparente.",
      "A medida 60x80x0,14 está disponível nas cores: Branca, Prata, Preta, Cobre, Ouro, Transparente, Rosa.",
    ],
    modelos: [
      { code: "PAC B 01", dim: "25x30x0,10", precos: [0.725, 0.576, 0.529] },
      { code: "PAC B 02", dim: "30x40x0,10", precos: [0.925, 0.768, 0.713] },
      { code: "PAC B 03", dim: "40x50x0,11", precos: [1.525, 1.296, 1.219] },
      { code: "PAC B 04", dim: "45x60x0,12", precos: [2, 1.752, 1.656] },
      { code: "PAC B 05", dim: "50x70x0,13", precos: [2.825, 2.544, 2.415] },
      { code: "PAC B 06", dim: "60x80x0,14", precos: [3.9, 3.576, 3.404] },
    ],
  },
  {
    id: "fita_hd",
    nome: "Alça Fita — HD (Alta Densidade)",
    faixas: [
      { min: 1000, max: 1999,   label: "1.000 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: ["Prata", "Ouro", "Roxo", "Lilás", "Azul", "Vermelho", "Laranja", "Amarelo", "Verde Água", "Verde Limão", "Rosa", "Rosa Neon", "Rosa Bebê", "Transparente", "Marrom", "Branca", "Preta"],
    observacoes: [
      "PFT 07 26x36x0,15 disponível nas cores: Preta, Branca, Transp., Rosa Bebê, Rosa, Vermelho, Azul, Amarelo e Ouro.",
      "Cor Rosa Neon é mais cara — consultar valores.",
    ],
    modelos: [
      { code: "PFT 02", dim: "45X55X0,15", precos: [2.9, 2.616, 2.484] },
      { code: "PFT 04", dim: "40X50X0,15", precos: [2.5, 2.232, 2.116] },
      { code: "PFT 06", dim: "30X45X0,15", precos: [1.875, 1.632, 1.541] },
      { code: "PFT 07", dim: "26X36X0,15", precos: [1.475, 1.248, 1.173] },
    ],
  },
  {
    id: "fita_bd",
    nome: "Alça Fita — BD (Baixa Densidade)",
    faixas: [
      { min: 1000, max: 1999,   label: "1.000 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: ["Prata", "Preta", "Branca", "Amarelo"],
    observacoes: [],
    modelos: [
      { code: "PFT B 01", dim: "30X45X0,15", precos: [2.1, 1.848, 1.748] },
      { code: "PFT B 02", dim: "40x50x0,15", precos: [2.725, 2.448, 2.323] },
      { code: "PFT B 03", dim: "45x55x0,15", precos: [3.125, 2.832, 2.691] },
    ],
  },
  {
    id: "vazada_vegetal",
    nome: "Alça Vazada Vegetal — HD",
    faixas: [
      { min: 1000, max: 1999,   label: "1.000 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: [],
    observacoes: ["Cores disponíveis: cadastrar em Configurações."],
    modelos: [
      { code: "PADV 01", dim: "30x35x13", precos: [1.55, 1.32, 1.242] },
      { code: "PADV 02", dim: "43x48x13", precos: [2.55, 2.28, 2.162] },
      { code: "PADV 03", dim: "50x60x13", precos: [3.675, 3.36, 3.197] },
    ],
  },
  {
    id: "vazada_hd",
    nome: "Alça Vazada — HD (Alta Densidade)",
    faixas: [
      { min: 500,  max: 1999,   label: "500 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: ["Branca", "Preta", "Roxo", "Lilás", "Azul Bebê", "Azul", "Vermelho", "Laranja", "Amarelo", "Verde Água", "Verde Limão", "Verde Bandeira", "Rosa", "Rosa Neon", "Rosa Bebê", "Transparente", "Marrom", "Vinho", "Prata", "Ouro"],
    observacoes: [
      "PAD 06 (16x22) disponível nas cores: Transparente, Rosa, Rosa Bebê, Vermelho, Azul, Marrom.",
      "PAD 08 (45x60x0,12) disponível nas cores: Amarelo e Transparente.",
    ],
    modelos: [
      { code: "PAD 01", dim: "20x30x0,7",   precos: [0.575, 0.432, 0.391] },
      { code: "PAD 02", dim: "25x37x0,7",   precos: [0.75, 0.552, 0.506] },
      { code: "PAD 03", dim: "30x43x0,7",   precos: [0.925, 0.72, 0.667] },
      { code: "PAD 04", dim: "36x48x0,7",   precos: [1.15, 0.936, 0.874] },
      { code: "PAD 05", dim: "37x55x0,7",   precos: [1.6, 1.368, 1.288] },
      { code: "PAD 06", dim: "16x22x0,10",  precos: [0.525, 0.384, 0.345] },
      { code: "PAD 07", dim: "40x50x0,10",  precos: [1.725, 1.488, 1.403] },
      { code: "PAD 08", dim: "45x60x0,12",  precos: [2.2, 1.944, 1.84] },
    ],
  },
  {
    id: "vazada_bd",
    nome: "Alça Vazada — BD (Baixa Densidade)",
    faixas: [
      { min: 500,  max: 1999,   label: "500 a 1.999" },
      { min: 2000, max: 4999,   label: "2.000 a 4.999" },
      { min: 5000, max: 999999, label: "5.000+" },
    ],
    pinturaApenasUmLado: false,
    cores: ["Prata", "Ouro", "Cobre", "Roxo", "Azul Bebê", "Azul", "Vermelho", "Laranja", "Amarelo", "Verde Água", "Verde Limão", "Verde Bandeira", "Rosa", "Rosa Bebê", "Creme", "Transparente", "Vinho", "Preta", "Branca"],
    observacoes: [
      "PBD 07 (16x20) disponível nas cores: Branco, Preto, Amarelo, Azul, Vermelho, Ouro, Prata, Laranja, Rosa, Rosa Bebê, Azul Bebê, Verde Limão, Verde Água, Roxo.",
    ],
    modelos: [
      { code: "PBD 02", dim: "37x52x12 (BRANCA)", precos: [1.8, 1.56, 1.472] },
      { code: "PBD 03", dim: "36x48x0,12",        precos: [1.575, 1.344, 1.265] },
      { code: "PBD 04", dim: "30x40x0,12",        precos: [1.2, 0.984, 0.92] },
      { code: "PBD 05", dim: "25x35x0,11",        precos: [0.925, 0.72, 0.667] },
      { code: "PBD 06", dim: "20x30x0,10",        precos: [0.655, 0.5088, 0.4646] },
      { code: "PBD 07", dim: "16x20x0,10",        precos: [0.525, 0.384, 0.345] },
    ],
  },
];

// Configuração padrão
const CONFIG_PADRAO = {
  modelos: MODELOS_BASE.map(([code, dim, sf, u64, mkp, tMin]) => ({
    code, dim,
    sacolasPorFolha: sf,
    usaFolha64: u64,
    markupProprio: mkp,     // null = usa o markup padrão; número = substitui
    tiragemMinChapa: tMin,  // null = chapa dilui pela tiragem real; número = tiragem mínima para amortização
  })),
  papeis: PAPEIS_BASE.map(([id, nome, f66, f64]) => ({ id, nome, folha66: f66, folha64: f64, preco: f66 })),
  alcas: ALCAS_BASE.map(([id, nome, custo, precoMilheiro]) => ({ id, nome, custo, precoMilheiro })),
  laminacao: { ...LAMINACAO_BASE },
  hotChapaFaixas: [...HOT_CHAPA_FAIXAS_BASE],
  hotChapaFrete: 50.00, // frete por chapa (Nova Clicheria é de fora)
  hotStampMarkup: 1.5, // multiplicador aplicado sobre o custo total do hot stamping
                       // (cobre mão de obra, energia da prensa, montagem e lucro)
  hotFilme: {
    largura_mm: 640,
    comprimento_m: 122,
    preco_total: 179.61,
    margem_sobra: 0.08,
    aproveitamento_sobra: 0, // 0 = pior caso (nada da sobra é reaproveitada)
  },
  impressaoPorFolha: 0.15,
  colaPorSacola: 0.25,
  vernizPorSacola: 0,
  ilhosPorUnidade: 0,
  ilhosPorSacola: 4,
  custoChapaUnitario: 60.00,
  tarifaFrete: 1.40,
  markupPadrao: 3.0,
  // Plástico
  plasticCategorias: PLASTIC_CATEGORIAS_BASE.map(c => ({ ...c })),
  pinturaPorCorPorLado: 0.30,
};

// =====================================================================
// PERSISTÊNCIA
// =====================================================================

const STORAGE_KEY = "calc_sacolas_papel_v22";

async function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...CONFIG_PADRAO, ...JSON.parse(raw) };
    }
  } catch (e) { /* não existe ainda */ }
  return CONFIG_PADRAO;
}

async function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch (e) {
    console.error("Erro ao salvar config:", e);
    return false;
  }
}

// =====================================================================
// FORMATAÇÃO E CÁLCULOS
// =====================================================================

const fmt = (v) =>
  (v == null || isNaN(v))
    ? "—"
    : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 4 });

const fmtSimple = (v) =>
  (v == null || isNaN(v))
    ? "—"
    : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });

function getFaixaKey(qty) {
  if (qty < 300) return null;
  if (qty < 500) return "q300";
  if (qty < 1000) return "q500";
  if (qty < 5000) return "q1000";
  return "q5000";
}

// Calcula o custo por sacola de uma alça.
// Se houver precoMilheiro cadastrado, deriva: (milheiro/1000) × 2 alças.
// Caso contrário, usa o custo manual.
function custoAlcaPorSacola(alca) {
  if (alca.precoMilheiro != null && alca.precoMilheiro > 0) {
    return (alca.precoMilheiro / 1000) * ALCAS_POR_SACOLA;
  }
  return alca.custo || 0;
}

function calcChapa(largura_cm, altura_cm, config) {
  if (!largura_cm || !altura_cm) return { area: 0, largFinal: 0, altFinal: 0, custoBase: 0, frete: 0, custo: 0 };
  // Fórmula real Nova Clicheria (calibrada contra 11 cotações reais):
  //   1) Adiciona 0,5cm de borda em cada lado (total +1cm em cada dimensão)
  //   2) Multiplica largura × altura e arredonda a área para cima (ceil)
  //   3) Aplica a tabela de faixas ou o R$/cm² acima de 100
  // Essa abordagem garante que a calculadora NUNCA cobre menos que o fornecedor
  // (evitando prejuízo), mas se aproxima muito do valor real (máx +R$ 10 acima).
  const largFinal = Number(largura_cm) + 1;
  const altFinal  = Number(altura_cm) + 1;
  const areaChapa = Math.ceil(largFinal * altFinal);
  let custoBase = 0;
  for (const faixa of config.hotChapaFaixas) {
    if (faixa.ate !== null && areaChapa <= faixa.ate) {
      custoBase = faixa.preco;
      break;
    }
    if (faixa.ate === null) {
      custoBase = areaChapa * faixa.porCm2;
      break;
    }
  }
  const frete = Number(config.hotChapaFrete) || 0;
  return { area: areaChapa, largFinal, altFinal, custoBase, frete, custo: custoBase + frete };
}

const HOT_LADOS_SACOLA = 2; // impressão nos dois lados da sacola

// Cálculo do filme por sacola.
// Cada batida consome uma FAIXA da bobina: largura_total × altura_da_arte
// (a máquina desperdiça a largura toda da bobina em cada batida).
// O parâmetro `aproveitamento_sobra` (0..1) reduz esse desperdício se a sobra
// da bobina for reaproveitada em outros pedidos.
function calcFilmePorSacola(largura_cm, altura_cm, config, lados = HOT_LADOS_SACOLA) {
  if (!largura_cm || !altura_cm) {
    return { areaArte: 0, areaFilmeBatida: 0, areaEfetivaBatida: 0, batidas: 0, areaFilmeSacola: 0, custo: 0, custoPorCm2: 0 };
  }
  const areaArte = Number(largura_cm) * Number(altura_cm);
  const bobinaLarguraCm = config.hotFilme.largura_mm / 10;
  const areaBobina_cm2 = bobinaLarguraCm * (config.hotFilme.comprimento_m * 100);
  const custoPorCm2 = config.hotFilme.preco_total / areaBobina_cm2;

  // Área desperdiçada por batida: largura da bobina × altura da arte
  const areaFilmeBatida = bobinaLarguraCm * Number(altura_cm);
  const aproveitamento = Math.max(0, Math.min(1, config.hotFilme.aproveitamento_sobra || 0));
  const areaEfetivaBatida = areaFilmeBatida * (1 - aproveitamento);

  const areaFilmeSacola = areaEfetivaBatida * lados;
  const custo = areaFilmeSacola * custoPorCm2 * (1 + config.hotFilme.margem_sobra);

  return {
    areaArte,
    areaFilmeBatida,        // área bruta consumida por batida
    areaEfetivaBatida,      // após aproveitamento
    batidas: lados,
    areaFilmeSacola,        // área efetiva por sacola
    custoPorCm2,
    custo,
  };
}

function calcOrcamento(input, config) {
  const {
    modelCode, paperId, qty, alcaId, coresLogomarca,
    usaLaminacao, usaVerniz, usaIlhos, usaHotStamp,
    hotLarg, hotAlt,
    markup, desconto,
  } = input;

  const modelo = config.modelos.find((m) => m.code === modelCode);
  const papel = config.papeis.find((p) => p.id === paperId);
  const alca = config.alcas.find((a) => a.id === alcaId);
  const faixaKey = getFaixaKey(qty);

  if (!modelo || !papel || !alca || !faixaKey) {
    return { erro: !faixaKey ? "Quantidade mínima é 300 unidades" : "Configuração incompleta" };
  }

  // 1) Papel + impressão (por sacola) — lógica simples
  //    O modelo define quantas sacolas saem por folha (embutido no código:
  //    SP 3007 = 3, SP 4003 = 4, SM 1008 = 1, SAT 05 = 0.5).
  //    Alguns modelos usam folha 64x88 (aproveitamento) em vez da 66x96 (padrão).
  const precoFolha = modelo.usaFolha64 ? (papel.folha64 ?? papel.preco) : (papel.folha66 ?? papel.preco);
  const sacolasPorFolha = modelo.sacolasPorFolha || 1;
  const consumoPapelSacola = precoFolha / sacolasPorFolha;
  const impressaoSacola = config.impressaoPorFolha / sacolasPorFolha;
  const custoPapelImpressao = consumoPapelSacola + impressaoSacola;

  // 2) Cola
  const custoCola = config.colaPorSacola;

  // 3) Chapas offset (1 inclusa + extras conforme nº de cores da logomarca)
  //    Se o modelo tem "tiragemMinChapa" definida, a chapa nunca continua
  //    diluindo após esse valor (ex: SP 9001 com tiragemMinChapa=500 sempre
  //    amortiza em NO MÁXIMO 500, mesmo em pedidos de 1.000, 5.000 etc.)
  //    Isso garante que o preço não caia demais em modelos pequenos.
  //    Em pedidos menores que o mínimo (ex: 300un), usa a qty real (chapa mais cara).
  const numChapas = Math.max(1, coresLogomarca || 1);
  const chapasExtras = numChapas - 1;
  const qtyParaChapa = modelo.tiragemMinChapa
    ? Math.min(qty, modelo.tiragemMinChapa)
    : qty;
  const custoChapa = (numChapas * config.custoChapaUnitario) / qtyParaChapa;

  // 4) Alça (custo embutindo ilhós no caso padrão)
  const custoAlca = custoAlcaPorSacola(alca);

  // 5) Ilhós opcional separado (para projetos sem ilhós embutido)
  const custoIlhos = usaIlhos ? (config.ilhosPorUnidade * config.ilhosPorSacola) : 0;

  // 6) Laminação
  const lamUnit = config.laminacao[modelCode];
  const custoLaminacao = (usaLaminacao && lamUnit != null) ? lamUnit : 0;
  const laminacaoIndisponivel = usaLaminacao && lamUnit == null;

  // 7) Verniz
  const custoVerniz = usaVerniz ? config.vernizPorSacola : 0;

  // 8) Hot stamping (chapa amortizada pela tiragem + filme por sacola)
  //    O custo bruto (chapa + filme) é multiplicado pelo markup do hot stamping
  //    (padrão 1,5x) para cobrir mão de obra, energia da prensa e lucro.
  let chapaInfo = { area: 0, custo: 0 };
  let filmeInfo = { areaArte: 0, custo: 0 };
  let hotChapaCustoBase = 0;
  let hotFilmeCustoBase = 0;
  let hotChapaPorSacola = 0;
  let hotFilmePorSacola = 0;
  const hotMarkup = Number(config.hotStampMarkup) || 1;
  if (usaHotStamp) {
    chapaInfo = calcChapa(hotLarg, hotAlt, config);
    filmeInfo = calcFilmePorSacola(hotLarg, hotAlt, config);
    hotChapaCustoBase = chapaInfo.custo / qty;
    hotFilmeCustoBase = filmeInfo.custo;
    hotChapaPorSacola = hotChapaCustoBase * hotMarkup;
    hotFilmePorSacola = hotFilmeCustoBase * hotMarkup;
  }

  // ── Fórmula oficial da Flor de Maria ────────────────────────────────
  // Papel + Impressão + Cola + Chapa (offset) → multiplicam × markup
  // Alça, laminação, verniz e hot stamping → já vêm com margem, somam direto
  //
  // Se o modelo tem markupProprio definido (ex: SAT 05 e SAT 06 com 2,4x),
  // ele substitui o markup padrão — útil para sacolas gigantes onde o preço
  // com markup 3x ficaria alto demais.
  // ────────────────────────────────────────────────────────────────────
  const custoInsumosProducao = custoPapelImpressao + custoCola + custoChapa;
  const markupEfetivo = modelo.markupProprio != null ? modelo.markupProprio : markup;
  const precoInsumosProducao = custoInsumosProducao * markupEfetivo;
  const somaExtras = custoAlca + custoIlhos + custoLaminacao + custoVerniz +
                     hotChapaPorSacola + hotFilmePorSacola;

  const custoUnitarioTotal = custoInsumosProducao + somaExtras;
  const precoVendaUnit = precoInsumosProducao + somaExtras;
  const precoVendaUnitComDesconto = precoVendaUnit * (1 - desconto);
  const totalCusto = custoUnitarioTotal * qty;
  const totalVenda = precoVendaUnitComDesconto * qty;
  const totalLucro = totalVenda - totalCusto;

  return {
    modelo, papel, alca, faixaKey, qty,
    componentes: {
      papelImpressao: custoPapelImpressao,
      cola: custoCola,
      chapaAmortizada: custoChapa,
      alca: custoAlca,
      ilhos: custoIlhos,
      laminacao: custoLaminacao,
      verniz: custoVerniz,
      hotChapa: hotChapaPorSacola,
      hotFilme: hotFilmePorSacola,
    },
    calculo: {
      custoInsumosProducao,
      precoInsumosProducao,
      somaExtras,
      markupEfetivo,
      qtyParaChapa,
    },
    extras: { chapaInfo, filmeInfo, laminacaoIndisponivel, numChapas, chapasExtras, consumoPapelSacola, impressaoSacola, hotChapaCustoBase, hotFilmeCustoBase, hotMarkup },
    custoUnitarioTotal,
    precoVendaUnit,
    precoVendaUnitComDesconto,
    totalCusto,
    totalVenda,
    totalLucro,
    markup,
    desconto,
  };
}

// =====================================================================
// COMPONENTES UI
// =====================================================================

// Senha simples do modo admin. Para trocar, edite abaixo.
const ADMIN_KEY = "florzinha";

function isAdmin() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get("admin") === ADMIN_KEY;
  } catch (e) {
    return false;
  }
}

function App() {
  const [config, setConfig] = useState(CONFIG_PADRAO);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("calc");
  const admin = isAdmin();

  useEffect(() => {
    loadConfig().then((c) => {
      setConfig(c);
      setLoaded(true);
    });
  }, []);

  const updateConfig = async (newConfig) => {
    setConfig(newConfig);
    await saveConfig(newConfig);
  };

  const resetConfig = async () => {
    if (!confirm("Restaurar todas as configurações para os valores padrão?")) return;
    setConfig(CONFIG_PADRAO);
    await saveConfig(CONFIG_PADRAO);
  };

  if (!loaded) {
    return <div style={styles.loading}>Carregando...</div>;
  }

  return (
    <div style={styles.app}>
      <style>{globalCSS}</style>
      <header style={styles.header}>
        <div className="app-header-inner" style={styles.headerInner}>
          <div style={styles.headerBrand}>
            <img src={LOGO_DATA_URL} alt="Flor de Maria" className="app-logo" style={styles.logo} />
            <div>
              <h1 className="app-title" style={styles.title}>Calculadora de Sacolas</h1>
              <p className="app-subtitle" style={styles.subtitle}>
                {admin
                  ? "Papel e plástico · custos, markup e preço final"
                  : "Papel e plástico · consulta de preços"}
              </p>
            </div>
          </div>
          <nav className="app-nav" style={styles.nav}>
            <button
              style={{ ...styles.navBtn, ...(tab === "calc" ? styles.navBtnActive : {}) }}
              onClick={() => setTab("calc")}>
              Sacola de papel
            </button>
            <button
              style={{ ...styles.navBtn, ...(tab === "plastic" ? styles.navBtnActive : {}) }}
              onClick={() => setTab("plastic")}>
              Sacola de plástico
            </button>
            {admin && (
              <button
                style={{ ...styles.navBtn, ...(tab === "cotacao" ? styles.navBtnActive : {}) }}
                onClick={() => setTab("cotacao")}>
                Cotação
              </button>
            )}
            <button
              style={{ ...styles.navBtn, ...(tab === "buscar" ? styles.navBtnActive : {}) }}
              onClick={() => setTab("buscar")}>
              Buscar modelo
            </button>
            {admin && (
              <button
                style={{ ...styles.navBtn, ...(tab === "config" ? styles.navBtnActive : {}) }}
                onClick={() => setTab("config")}>
                Configurações
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="app-main" style={styles.main}>
        {tab === "calc" && <Calculator config={config} admin={admin} />}
        {tab === "plastic" && <PlasticCalculator config={config} admin={admin} />}
        {admin && tab === "cotacao" && <QuotationHub config={config} onUpdate={updateConfig} />}
        {tab === "buscar" && <ModeloFinder config={config} onSelect={(code) => setTab("calc")} />}
        {admin && tab === "config" && <Settings config={config} onUpdate={updateConfig} onReset={resetConfig} />}
      </main>

      <footer className="app-footer" style={styles.footer}>
        {admin
          ? "Modo administrador · As configurações ficam salvas neste navegador."
          : "Flor de Maria Embalagens · Os preços exibidos são finais, sem desconto. Negociações devem ser alinhadas com a administração."
        }
      </footer>
    </div>
  );
}

// ---------- Calculadora principal ----------

function Calculator({ config, admin }) {
  const [modelCode, setModelCode]   = useState(config.modelos[4].code); // SP 4003 default
  const [paperId, setPaperId]       = useState(config.papeis[2].id);    // OFFSET 180 default
  const [qty, setQty]               = useState("1000");
  const [alcaId, setAlcaId]         = useState(config.alcas[0].id);
  const [coresLogomarca, setCoresLogomarca] = useState(1);
  const [usaLaminacao, setUsaLaminacao] = useState(false);
  const [usaVerniz, setUsaVerniz]   = useState(false);
  const [usaIlhos, setUsaIlhos]     = useState(false);
  const [usaHotStamp, setUsaHotStamp] = useState(false);
  const [hotLarg, setHotLarg]       = useState("5");
  const [hotAlt, setHotAlt]         = useState("3");
  const [markup, setMarkup]         = useState(config.markupPadrao);
  const [desconto, setDesconto]     = useState(0);

  const orcamento = useMemo(() => calcOrcamento({
    modelCode, paperId, qty: Number(qty) || 0, alcaId, coresLogomarca,
    usaLaminacao, usaVerniz, usaIlhos, usaHotStamp,
    hotLarg: Number(hotLarg) || 0, hotAlt: Number(hotAlt) || 0, markup, desconto,
  }, config), [modelCode, paperId, qty, alcaId, coresLogomarca, usaLaminacao, usaVerniz,
              usaIlhos, usaHotStamp, hotLarg, hotAlt, markup, desconto, config]);

  return (
    <div className="app-calc-grid" style={styles.calcGrid}>
      {/* COLUNA ESQUERDA: FORM */}
      <section className="app-card" style={styles.card}>
        <h2 style={styles.cardTitle}>Pedido</h2>

        <Field label="Modelo da sacola">
          <select style={styles.input} value={modelCode}
                  onChange={(e) => setModelCode(e.target.value)}>
            {config.modelos.map((m) => (
              <option key={m.code} value={m.code}>{m.code} — {m.dim}</option>
            ))}
          </select>
        </Field>

        <Field label="Tipo de papel">
          <select style={styles.input} value={paperId}
                  onChange={(e) => setPaperId(e.target.value)}>
            {config.papeis.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </Field>

        <Field label="Quantidade">
          <input type="number" min="0" step="50" style={styles.input}
                 value={qty} onChange={(e) => setQty(e.target.value)} />
          <small style={styles.hint}>
            Faixa atual: {orcamento.faixaKey ? FAIXAS.find(f => f.key === orcamento.faixaKey)?.label : "abaixo do mínimo"}
          </small>
        </Field>

        <Field label="Alça">
          <select style={styles.input} value={alcaId}
                  onChange={(e) => setAlcaId(e.target.value)}>
            {config.alcas.map((a) => (
              <option key={a.id} value={a.id}>{a.nome} — {fmt(custoAlcaPorSacola(a))}/un.</option>
            ))}
          </select>
          <small style={styles.hint}>Ilhós já embutido (exceto "Sem alça")</small>
        </Field>

        <Field label="Cores da embalagem">
          <input type="number" min="1" max="8" step="1" style={styles.input}
                 value={coresLogomarca}
                 onChange={(e) => setCoresLogomarca(Math.max(1, Number(e.target.value) || 1))} />
          <small style={styles.hint}>Total de cores na arte (logomarca + cores da embalagem)</small>
        </Field>

        <h3 style={styles.sectionTitle}>Acabamentos opcionais</h3>

        <CheckRow checked={usaLaminacao} onChange={setUsaLaminacao}
                  label="Laminação (fosca ou brilhosa)" />
        {usaLaminacao && config.laminacao[modelCode] == null && (
          <p style={styles.warn}>⚠ Laminação não disponível para este modelo</p>
        )}

        <CheckRow checked={usaVerniz} onChange={setUsaVerniz}
                  label="Verniz" hint={config.vernizPorSacola === 0 ? "Sem custo cadastrado — defina em Configurações" : `${fmt(config.vernizPorSacola)}/un.`} />

        <CheckRow checked={usaIlhos} onChange={setUsaIlhos}
                  label="Ilhós separado (projeto sem ilhós embutido)"
                  hint={config.ilhosPorUnidade === 0 ? "Sem custo cadastrado — defina em Configurações" : `${fmt(config.ilhosPorUnidade)} × ${config.ilhosPorSacola} ilhoses/sacola`} />

        <CheckRow checked={usaHotStamp} onChange={setUsaHotStamp}
                  label="Hot stamping" />
        {usaHotStamp && (
          <div style={styles.subBox}>
            <div style={styles.row2}>
              <Field label="Largura da arte (cm)" small>
                <input type="number" min="0" step="0.1" style={styles.input}
                       value={hotLarg} onChange={(e) => setHotLarg(e.target.value)} />
              </Field>
              <Field label="Altura da arte (cm)" small>
                <input type="number" min="0" step="0.1" style={styles.input}
                       value={hotAlt} onChange={(e) => setHotAlt(e.target.value)} />
              </Field>
            </div>
          </div>
        )}

        {admin && (
          <>
            <h3 style={styles.sectionTitle}>Margem e desconto</h3>

            <Field label={`Markup (multiplicador): ${markup.toFixed(2)}×`}>
              <input type="range" min="1" max="5" step="0.1"
                     value={markup} onChange={(e) => setMarkup(Number(e.target.value))}
                     style={styles.slider} />
            </Field>

            <Field label={`Desconto: ${(desconto * 100).toFixed(0)}%`}>
              <input type="range" min="0" max="0.5" step="0.01"
                     value={desconto} onChange={(e) => setDesconto(Number(e.target.value))}
                     style={styles.slider} />
            </Field>
          </>
        )}
      </section>

      {/* COLUNA DIREITA: RESULTADO */}
      <section className="app-card" style={{ ...styles.card, ...styles.resultCard }}>
        {orcamento.erro
          ? <p style={styles.error}>{orcamento.erro}</p>
          : <Resultado o={orcamento} config={config} admin={admin} />
        }
      </section>
    </div>
  );
}

function Resultado({ o, config, admin }) {
  const c = o.componentes;
  const [mostrarOrcamento, setMostrarOrcamento] = useState(false);

  // Insumos de produção (multiplicam por markup): papel+imp, cola, chapa
  const insumosProducao = [
    ["Papel + impressão", c.papelImpressao,
     `(folha ${fmt(o.extras.consumoPapelSacola * (o.modelo.sacolasPorFolha || 1))} + imp ${fmt(config.impressaoPorFolha)}) ÷ ${o.modelo.sacolasPorFolha || 1} sacola${(o.modelo.sacolasPorFolha || 1) === 1 ? "" : "s"}/folha${o.modelo.usaFolha64 ? " (folha 64)" : ""}`],
    ["Cola hotmelt", c.cola, "fixo por sacola"],
    ["Chapas offset", c.chapaAmortizada,
     `${o.extras.numChapas} chapa${o.extras.numChapas > 1 ? "s" : ""} (1 inclusa${o.extras.chapasExtras > 0 ? ` + ${o.extras.chapasExtras} extra${o.extras.chapasExtras > 1 ? "s" : ""}` : ""}) × ${fmtSimple(config.custoChapaUnitario)} ÷ ${(o.calculo.qtyParaChapa || o.qty).toLocaleString("pt-BR")} un.${o.modelo.tiragemMinChapa && o.qty > o.modelo.tiragemMinChapa ? ` (travada em ${o.modelo.tiragemMinChapa.toLocaleString("pt-BR")}un do ${o.modelo.code})` : ""}`],
  ];

  // Extras (já com margem, somam direto): alça, ilhós, laminação, verniz, hot stamping
  // Detalhes técnicos mostrados só para admin (vendedor não vê custos internos)
  const extras = [
    ["Alça (" + o.alca.nome + ")", c.alca,
     admin && o.alca.precoMilheiro != null && o.alca.precoMilheiro > 0
       ? `${ALCAS_POR_SACOLA} × ${fmtSimple(o.alca.precoMilheiro / 1000)} (milheiro a ${fmtSimple(o.alca.precoMilheiro)})`
       : (admin ? "ilhós embutido" : "")],
  ];
  if (c.ilhos > 0) extras.push(["Ilhós separado", c.ilhos, admin ? `${config.ilhosPorSacola} × ${fmt(config.ilhosPorUnidade)}` : ""]);
  if (c.laminacao > 0) extras.push(["Laminação", c.laminacao, admin ? "fosca/brilhosa" : ""]);
  if (c.verniz > 0) extras.push(["Verniz", c.verniz, ""]);
  if (c.hotChapa > 0) extras.push([
    "Hot stamping — chapa", c.hotChapa,
    admin
      ? `chapa ${o.extras.chapaInfo.area} cm² (${fmtSimple(o.extras.chapaInfo.custoBase)} + frete ${fmtSimple(o.extras.chapaInfo.frete)}) ÷ ${o.qty} un. = ${fmtSimple(o.extras.hotChapaCustoBase)} × markup ${o.extras.hotMarkup}x`
      : "diluído na tiragem",
  ]);
  if (c.hotFilme > 0) extras.push([
    "Hot stamping — filme", c.hotFilme,
    admin
      ? `${(o.extras.filmeInfo?.areaFilmeSacola || 0).toFixed(0)} cm² de filme/sacola (bobina ${(config.hotFilme.largura_mm/10).toFixed(0)}cm × 2 batidas) + ${(config.hotFilme.margem_sobra * 100).toFixed(0)}% sobra = ${fmtSimple(o.extras.hotFilmeCustoBase)} × markup ${o.extras.hotMarkup}x`
      : "por sacola",
  ]);

  return (
    <>
      <h2 style={styles.cardTitle}>Resultado</h2>
      <p style={styles.subtle}>
        {o.modelo.code} · {o.modelo.dim} · {o.papel.nome} · {o.qty.toLocaleString("pt-BR")} un.
      </p>

      {/* SEÇÃO INSUMOS (só admin) — vendedor não precisa saber o custo de papel/cola/chapa */}
      {admin && (
        <>
          <h3 style={styles.sectionTitle}>Insumos de produção (× {(o.calculo.markupEfetivo || o.markup).toFixed(2)})</h3>
          <table className="app-table" style={styles.table}>
            <tbody>
              {insumosProducao.map(([lbl, val, det], i) => (
                <tr key={i}>
                  <td style={styles.tdLabel}>
                    {lbl}
                    {det && <div style={styles.tdHint}>{det}</div>}
                  </td>
                  <td style={styles.tdVal}>{fmt(val)}</td>
                </tr>
              ))}
              <tr>
                <td style={styles.tdLabel}>
                  <strong>Subtotal insumos</strong>
                  <div style={styles.tdHint}>papel + impressão + cola + chapa</div>
                </td>
                <td style={styles.tdVal}><strong>{fmt(o.calculo.custoInsumosProducao)}</strong></td>
              </tr>
              <tr style={styles.trTotal}>
                <td style={styles.tdLabel}>
                  <strong>× markup ({(o.calculo.markupEfetivo || o.markup).toFixed(2)}×)</strong>
                  <div style={styles.tdHint}>
                    {o.modelo.markupProprio != null
                      ? `markup próprio do ${o.modelo.code} (padrão da calculadora é ${o.markup.toFixed(2)}×)`
                      : "com margem embutida"}
                  </div>
                </td>
                <td style={styles.tdVal}><strong>{fmt(o.calculo.precoInsumosProducao)}</strong></td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      <h3 style={styles.sectionTitle}>
        {admin ? "Extras (já com margem — somam direto)" : "Acabamentos inclusos"}
      </h3>
      <table className="app-table" style={styles.table}>
        <tbody>
          {extras.map(([lbl, val, det], i) => (
            <tr key={i}>
              <td style={styles.tdLabel}>
                {lbl}
                {det && <div style={styles.tdHint}>{det}</div>}
              </td>
              <td style={styles.tdVal}>{fmt(val)}</td>
            </tr>
          ))}
          {admin && (
            <tr style={styles.trTotal}>
              <td style={styles.tdLabel}><strong>Subtotal extras</strong></td>
              <td style={styles.tdVal}><strong>{fmt(o.calculo.somaExtras)}</strong></td>
            </tr>
          )}
        </tbody>
      </table>

      {admin && o.desconto > 0 && (
        <>
          <h3 style={styles.sectionTitle}>Desconto</h3>
          <table className="app-table" style={styles.table}>
            <tbody>
              <tr>
                <td style={styles.tdLabel}>Preço antes do desconto</td>
                <td style={styles.tdVal}>{fmt(o.precoVendaUnit)}</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>Desconto de {(o.desconto * 100).toFixed(0)}%</td>
                <td style={styles.tdVal}>-{fmt(o.precoVendaUnit * o.desconto)}</td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      <div style={styles.priceBox}>
        <div style={styles.priceLabel}>Preço final por sacola</div>
        <div style={styles.priceValue}>{fmtSimple(o.precoVendaUnitComDesconto)}</div>
        <div style={styles.priceTotal}>
          Total do pedido: <strong>{fmtSimple(o.totalVenda)}</strong>
        </div>
        {admin && (
          <div style={styles.priceProfit}>
            Lucro estimado: {fmtSimple(o.totalLucro)} ({((o.totalLucro / o.totalVenda) * 100).toFixed(1)}% do faturamento)
          </div>
        )}
      </div>

      <button
        style={{
          marginTop: 14,
          width: "100%",
          padding: "14px 20px",
          background: palette.accent,
          color: "#fff",
          border: "none",
          borderRadius: 10,
          fontSize: 15,
          fontWeight: 700,
          cursor: "pointer",
          letterSpacing: 0.3,
        }}
        onClick={() => setMostrarOrcamento(true)}
      >
        📄 Gerar orçamento imprimível
      </button>

      <ComparadorTiragens o={o} config={config} />

      {admin && (
        <p style={styles.disclaimer}>
          ⓘ Só papel + impressão + cola + chapa multiplicam pelo markup. Alça, laminação, verniz e hot stamping já vêm com margem embutida no preço.
        </p>
      )}

      {mostrarOrcamento && (
        <GerarOrcamentoModal o={o} config={config} onClose={() => setMostrarOrcamento(false)} />
      )}
    </>
  );
}

// Gera um orçamento imprimível no formato oficial da Flor de Maria.
// Abre um modal com dados do cliente + preview do documento + botão de imprimir.
function GerarOrcamentoModal({ o, config, onClose }) {
  // Dados do vendedor e cliente — preenchidos pelo usuário
  const [numOrc, setNumOrc] = useState(String(Math.floor(1000 + Math.random() * 9000)));
  const [grupo, setGrupo] = useState("");
  const [vendedor, setVendedor] = useState("");
  const [destinatario, setDestinatario] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [cidade, setCidade] = useState("");
  const [validade, setValidade] = useState("7");
  const [prazoEntrega, setPrazoEntrega] = useState("25 DIAS ÚTEIS");
  const [formaPagamento, setFormaPagamento] = useState("PARCELADO");

  // Hoje no formato DD/MM/AAAA
  const hoje = new Date();
  const dataEmissao = `${String(hoje.getDate()).padStart(2, "0")}/${String(hoje.getMonth() + 1).padStart(2, "0")}/${hoje.getFullYear()}`;
  const dataRodape = `${dataEmissao} ${String(hoje.getHours()).padStart(2, "0")}:${String(hoje.getMinutes()).padStart(2, "0")}`;

  // Monta o HTML do orçamento isolado (para abrir em nova janela/aba e imprimir).
  // Essa abordagem funciona bem em desktop E mobile (iOS/Android) — não depende
  // de `visibility: hidden` no DOM principal, que falha em alguns navegadores móveis.
  const montarHTMLOrcamento = () => {
    const valorUn = o.precoVendaUnitComDesconto.toFixed(2).replace(".", ",");
    const valorTotal = o.totalVenda.toFixed(2).replace(".", ",");
    const titulo = `Orçamento ${numOrc} - Flor de Maria`;
    return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${titulo}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; color: #222; font-size: 12px; padding: 20mm 18mm; background: #fff; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; }
  .logo { width: 80px; height: 80px; background: #8B111C; padding: 8px; border-radius: 4px; object-fit: contain; }
  .empresa { text-align: right; font-size: 11px; line-height: 1.5; }
  .empresa-nome { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
  .sep { border-top: 1px solid #ddd; margin: 0 0 14px 0; }
  .linha { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; }
  .destinatario { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 18px; font-size: 12px; }
  .titulo-itens { text-align: center; font-size: 16px; font-weight: 700; padding: 10px 0; border-bottom: 3px solid #8B111C; margin-bottom: 14px; }
  .grupo { background: #f5f5f5; padding: 8px 12px; font-weight: 600; font-size: 13px; border-left: 4px solid #8B111C; margin-bottom: 8px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; }
  th, td { padding: 7px; border: 1px solid #ddd; text-align: left; }
  th { background: #f5f5f5; font-weight: 600; }
  .right { text-align: right; }
  .total-row { background: #fafafa; font-weight: 600; }
  .totais { text-align: right; margin-bottom: 20px; }
  .subtotal { font-size: 15px; font-weight: 700; margin-bottom: 4px; }
  .liquido { font-size: 18px; font-weight: 700; color: #8B111C; }
  .obs-titulo { font-weight: 700; font-size: 13px; margin-bottom: 8px; }
  .obs-lista { padding: 10px 10px 10px 28px; border: 1px solid #ddd; border-radius: 4px; font-size: 10.5px; line-height: 1.5; color: #333; }
  .obs-lista li { margin-bottom: 4px; }
  .pagamento { font-weight: 700; font-size: 13px; margin: 18px 0 32px 0; }
  .assinaturas { display: flex; justify-content: space-around; margin-top: 42px; font-size: 11px; }
  .assinatura { text-align: center; width: 40%; }
  .assinatura-linha { border-top: 1px solid #222; padding-top: 6px; }
  .rodape { display: flex; justify-content: space-between; margin-top: 36px; padding-top: 10px; border-top: 1px solid #ddd; font-size: 10px; color: #666; }
  @page { size: A4; margin: 0; }
  @media print {
    body { padding: 18mm 15mm; }
    .no-print { display: none !important; }
  }
  .botoes-topo { position: sticky; top: 0; background: #f5f0e8; padding: 12px; margin: -20mm -18mm 18px -18mm; border-bottom: 2px solid #8B111C; text-align: center; display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .botoes-topo button { padding: 10px 18px; border: none; border-radius: 6px; font-size: 14px; font-weight: 600; cursor: pointer; }
  .btn-print { background: #8B111C; color: #fff; }
  .btn-close { background: #ccc; color: #222; }
</style>
</head>
<body>
  <div class="botoes-topo no-print">
    <button class="btn-print" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
    <button class="btn-close" onclick="window.close()">Fechar</button>
  </div>

  <div class="header">
    <img src="${LOGO_DATA_URL}" alt="Flor de Maria" class="logo" />
    <div class="empresa">
      <div class="empresa-nome">FLOR DE MARIA EIRELI</div>
      <div>CNPJ: 22.914.879/0001-10</div>
      <div>RUA BAHIA, 613 - CENTRO</div>
      <div>ITINGA DO MARANHÃO - MA</div>
      <div>FONE: 0800 222 0055</div>
    </div>
  </div>
  <hr class="sep" />

  <div class="linha"><div><strong>ORÇAMENTO Nº:</strong> ${numOrc}</div><div><strong>VALIDADE:</strong> ${validade}</div></div>
  <div class="linha">
    <div>
      <div><strong>EMISSÃO:</strong> ${dataEmissao}</div>
      <div><strong>VENDEDOR:</strong> ${vendedor || "—"}</div>
    </div>
    <div><strong>PRAZO DE ENTREGA:</strong> ${prazoEntrega}</div>
  </div>
  <hr class="sep" />

  <div class="destinatario">
    <div>
      <div><strong>DESTINATÁRIO:</strong> ${destinatario || "—"}</div>
      <div><strong>EMAIL:</strong> ${email || "N/A"}</div>
      <div><strong>CNPJ/CPF:</strong> ${cnpj || "N/A"}</div>
    </div>
    <div>
      <div><strong>RESPONSÁVEL:</strong> ${responsavel || "—"}</div>
      <div><strong>TELEFONE:</strong> ${telefone || "0"}</div>
      <div><strong>CIDADE - UF:</strong> ${cidade || "—"}</div>
    </div>
  </div>

  <div class="titulo-itens">ITENS DO PEDIDO - PAPEL</div>

  ${grupo ? `<div class="grupo">Grupo ${grupo}</div>` : ""}

  <table>
    <thead>
      <tr>
        <th>Qtd</th><th>Dimensão</th><th>Papel</th><th>Modelo</th>
        <th>Cor</th><th>Alça</th><th class="right">Valor UN</th><th class="right">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${o.qty}</td>
        <td>${o.modelo.code} - ${o.modelo.dim.toUpperCase()}</td>
        <td>${o.papel.nome}</td>
        <td>SACOLA DE PAPEL COM ALÇA</td>
        <td>N/A</td>
        <td>C/Alça - ${o.alca.nome}</td>
        <td class="right">${valorUn}</td>
        <td class="right">${valorTotal}</td>
      </tr>
      <tr class="total-row">
        <td>${o.qty}</td>
        <td colspan="6"></td>
        <td class="right">${valorTotal}</td>
      </tr>
    </tbody>
  </table>

  <div class="totais">
    <div class="subtotal">SUBTOTAL: R$ ${valorTotal}</div>
    <div class="liquido">VALOR LÍQUIDO: R$ ${valorTotal}</div>
  </div>

  <div class="obs-titulo">OBSERVAÇÕES:</div>
  <ol class="obs-lista">
    <li><strong>Reservamo-nos o direito de faturar e entregar 10% a mais ou menos da quantidade solicitada.</strong> (Essa margem é comum na fabricação de sacolas personalizadas).</li>
    <li>Frete Grátis apenas para Marabá - PA e Imperatriz - MA. Para demais regiões o frete é por conta do cliente.</li>
    <li>O prazo de entrega combinado começará a vigorar a partir da arte aprovada e pagamento total ou parcial do pedido.</li>
    <li>Nos pedidos de sacolas cuja especificação de cor não contenha indicação de código Pantone (PMS), poderá haver variação de tonalidade em relação a pedidos anteriores. Tal variação decorre das limitações técnicas do processo de produção e da ausência de referência exata para correspondência de cor. Sendo assim, não responsabilizamos por eventuais diferenças de tonalidade entre os lotes, desde que mantidos dentro dos padrões aceitáveis de variação do setor.</li>
    <li>As caixas personalizadas adquiridas serão enviadas desmontadas, em razão das limitações logísticas e da necessidade de otimização do acondicionamento para transporte. Tal procedimento visa garantir a integridade dos produtos e a redução de custos com frete.</li>
    <li>Ao ser autorizada (por meio eletrônico ou assinado), essa proposta se valida formalmente como CONTRATO DE VENDA.</li>
  </ol>

  <div class="pagamento">Forma de Pagamento: ${formaPagamento}</div>

  <div class="assinaturas">
    <div class="assinatura">
      <div class="assinatura-linha">
        <strong>${vendedor || "VENDEDOR"}</strong>
        <div>Vendedor(a)</div>
      </div>
    </div>
    <div class="assinatura">
      <div class="assinatura-linha">
        <strong>${destinatario || "CLIENTE"}</strong>
        <div>Cliente</div>
      </div>
    </div>
  </div>

  <div class="rodape">
    <span>${dataRodape}</span>
    <span>Página 1 de 1</span>
    <span>www.flordemariaemb.com.br</span>
  </div>
</body>
</html>`;
  };

  const imprimir = () => {
    const html = montarHTMLOrcamento();
    // Abre nova janela/aba com o orçamento isolado — funciona em desktop e mobile
    const w = window.open("", "_blank");
    if (!w) {
      alert("Habilite popups neste navegador para gerar o orçamento imprimível.");
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    // Em desktop, dispara print automaticamente após carregar.
    // Em mobile, o usuário usa o botão imprimir na própria página (iOS não aceita print automático).
    w.onload = () => {
      // Só auto-imprime em desktop (evita loop estranho no iOS)
      const ehMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (!ehMobile) {
        setTimeout(() => w.print(), 300);
      }
    };
  };

  const abrirWhatsApp = () => {
    const tel = telefone.replace(/\D/g, "");
    const msg = `Olá ${responsavel || destinatario || "cliente"}!%0A%0ASegue orçamento Nº ${numOrc} da Flor de Maria Embalagens:%0A%0A${o.qty.toLocaleString("pt-BR")} un. ${o.modelo.code} (${o.modelo.dim}) ${o.papel.nome}%0APreço unitário: ${fmtSimple(o.precoVendaUnitComDesconto)}%0ATotal: ${fmtSimple(o.totalVenda)}%0A%0AValidade: ${validade} dias · Prazo: ${prazoEntrega}%0A%0AQualquer dúvida estou à disposição!`;
    const url = tel
      ? `https://wa.me/55${tel}?text=${msg}`
      : `https://wa.me/?text=${msg}`;
    window.open(url, "_blank");
  };

  return (
    <>
      {/* Overlay escuro */}
      <div
        className="orc-no-print"
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
          zIndex: 999, display: "flex", justifyContent: "center",
          alignItems: "flex-start", padding: 20, overflow: "auto",
        }}
      >
        {/* Container do modal */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: palette.paper, borderRadius: 12, maxWidth: 1000,
            width: "100%", margin: "20px auto", padding: 0,
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          {/* Barra superior — fora da impressão */}
          <div className="orc-no-print orc-modal-topbar" style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "16px 24px", borderBottom: `1px solid ${palette.rule}`,
            background: palette.card, borderRadius: "12px 12px 0 0", flexWrap: "wrap", gap: 10,
          }}>
            <h2 style={{ margin: 0, fontSize: 18, color: palette.ink }}>
              Gerar orçamento
            </h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button onClick={abrirWhatsApp} style={{
                padding: "10px 16px", background: "#25D366", color: "#fff",
                border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600,
              }}>
                💬 WhatsApp
              </button>
              <button onClick={imprimir} style={{
                padding: "10px 16px", background: palette.accent, color: "#fff",
                border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600,
              }}>
                🖨️ Imprimir / Salvar PDF
              </button>
              <button onClick={onClose} style={{
                padding: "10px 16px", background: "transparent", color: palette.ink,
                border: `1px solid ${palette.rule}`, borderRadius: 8, cursor: "pointer",
              }}>
                Fechar
              </button>
            </div>
          </div>

          {/* Formulário de dados — fora da impressão */}
          <div className="orc-no-print" style={{
            padding: "16px 24px", background: palette.accentSoft,
            borderBottom: `1px solid ${palette.rule}`,
          }}>
            <p style={{ ...styles.helpText, marginTop: 0, marginBottom: 12, fontSize: 13 }}>
              Preencha os dados abaixo antes de imprimir. O preview atualiza em tempo real.
            </p>
            <div className="orc-modal-form" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              <OrcField label="Nº orçamento" value={numOrc} onChange={setNumOrc} />
              <OrcField label="Vendedor" value={vendedor} onChange={setVendedor} placeholder="Ex: LUCAS MENEZES" />
              <OrcField label="Grupo/Projeto" value={grupo} onChange={setGrupo} placeholder="Ex: BIOATIVA" />
              <OrcField label="Destinatário" value={destinatario} onChange={setDestinatario} placeholder="Nome da empresa" />
              <OrcField label="Responsável" value={responsavel} onChange={setResponsavel} placeholder="Nome do contato" />
              <OrcField label="CNPJ/CPF" value={cnpj} onChange={setCnpj} placeholder="N/A" />
              <OrcField label="E-mail" value={email} onChange={setEmail} placeholder="N/A" />
              <OrcField label="Telefone" value={telefone} onChange={setTelefone} placeholder="(DDD) 00000-0000" />
              <OrcField label="Cidade - UF" value={cidade} onChange={setCidade} placeholder="Ex: SANTAREM - PA" />
              <OrcField label="Validade (dias)" value={validade} onChange={setValidade} />
              <OrcField label="Prazo entrega" value={prazoEntrega} onChange={setPrazoEntrega} />
              <OrcField label="Forma de pagamento" value={formaPagamento} onChange={setFormaPagamento} />
            </div>
          </div>

          {/* PREVIEW DO ORÇAMENTO (que será impresso) */}
          <div className="orc-print orc-modal-preview" style={{
            padding: 32, background: "#fff", color: "#222", fontSize: 12, fontFamily: "Arial, sans-serif",
            overflowX: "auto",
          }}>
            {/* Cabeçalho */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <img src={LOGO_DATA_URL} alt="Flor de Maria" style={{
                width: 80, height: 80, background: palette.accent, padding: 8, borderRadius: 4,
              }} />
              <div style={{ textAlign: "right", fontSize: 11, lineHeight: 1.5 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#222", marginBottom: 2 }}>
                  FLOR DE MARIA EIRELI
                </div>
                <div>CNPJ: 22.914.879/0001-10</div>
                <div>RUA BAHIA, 613 - CENTRO</div>
                <div>ITINGA DO MARANHÃO - MA</div>
                <div>FONE: 0800 222 0055</div>
              </div>
            </div>

            <hr style={{ border: "none", borderTop: "1px solid #ddd", margin: "0 0 14px 0" }} />

            {/* Nº orçamento / validade */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 12 }}>
              <div><strong>ORÇAMENTO Nº:</strong> {numOrc}</div>
              <div><strong>VALIDADE:</strong> {validade}</div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: 12 }}>
              <div>
                <div><strong>EMISSÃO:</strong> {dataEmissao}</div>
                <div><strong>VENDEDOR:</strong> {vendedor || "—"}</div>
              </div>
              <div><strong>PRAZO DE ENTREGA:</strong> {prazoEntrega}</div>
            </div>

            <hr style={{ border: "none", borderTop: "1px solid #ddd", margin: "4px 0 14px 0" }} />

            {/* Destinatário */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20, fontSize: 12 }}>
              <div>
                <div><strong>DESTINATÁRIO:</strong> {destinatario || "—"}</div>
                <div><strong>EMAIL:</strong> {email || "N/A"}</div>
                <div><strong>CNPJ/CPF:</strong> {cnpj || "N/A"}</div>
              </div>
              <div>
                <div><strong>RESPONSÁVEL:</strong> {responsavel || "—"}</div>
                <div><strong>TELEFONE:</strong> {telefone || "0"}</div>
                <div><strong>CIDADE - UF:</strong> {cidade || "—"}</div>
              </div>
            </div>

            {/* Título dos itens */}
            <div style={{
              textAlign: "center", fontSize: 16, fontWeight: 700, color: "#222",
              padding: "12px 0", borderBottom: `3px solid ${palette.accent}`, marginBottom: 14,
            }}>
              ITENS DO PEDIDO - PAPEL
            </div>

            {/* Grupo */}
            {grupo && (
              <div style={{
                background: "#f5f5f5", padding: "8px 12px", fontWeight: 600,
                fontSize: 13, borderLeft: `4px solid ${palette.accent}`, marginBottom: 8,
              }}>
                Grupo {grupo}
              </div>
            )}

            {/* Tabela de itens */}
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 16, fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#f5f5f5" }}>
                  <th style={{ padding: 8, textAlign: "left", border: "1px solid #ddd" }}>Qtd</th>
                  <th style={{ padding: 8, textAlign: "left", border: "1px solid #ddd" }}>Dimensão</th>
                  <th style={{ padding: 8, textAlign: "left", border: "1px solid #ddd" }}>Papel</th>
                  <th style={{ padding: 8, textAlign: "left", border: "1px solid #ddd" }}>Modelo</th>
                  <th style={{ padding: 8, textAlign: "left", border: "1px solid #ddd" }}>Cor</th>
                  <th style={{ padding: 8, textAlign: "left", border: "1px solid #ddd" }}>Alça</th>
                  <th style={{ padding: 8, textAlign: "right", border: "1px solid #ddd" }}>Valor UN</th>
                  <th style={{ padding: 8, textAlign: "right", border: "1px solid #ddd" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: 8, border: "1px solid #ddd" }}>{o.qty}</td>
                  <td style={{ padding: 8, border: "1px solid #ddd" }}>{o.modelo.code} - {o.modelo.dim.toUpperCase()}</td>
                  <td style={{ padding: 8, border: "1px solid #ddd" }}>{o.papel.nome}</td>
                  <td style={{ padding: 8, border: "1px solid #ddd" }}>SACOLA DE PAPEL COM ALÇA</td>
                  <td style={{ padding: 8, border: "1px solid #ddd" }}>N/A</td>
                  <td style={{ padding: 8, border: "1px solid #ddd" }}>C/Alça - {o.alca.nome}</td>
                  <td style={{ padding: 8, border: "1px solid #ddd", textAlign: "right" }}>
                    {o.precoVendaUnitComDesconto.toFixed(2).replace(".", ",")}
                  </td>
                  <td style={{ padding: 8, border: "1px solid #ddd", textAlign: "right" }}>
                    {o.totalVenda.toFixed(2).replace(".", ",")}
                  </td>
                </tr>
                <tr style={{ background: "#fafafa", fontWeight: 600 }}>
                  <td style={{ padding: 8, border: "1px solid #ddd" }}>{o.qty}</td>
                  <td colSpan={6} style={{ padding: 8, border: "1px solid #ddd" }}></td>
                  <td style={{ padding: 8, border: "1px solid #ddd", textAlign: "right" }}>
                    {o.totalVenda.toFixed(2).replace(".", ",")}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Totais */}
            <div style={{ textAlign: "right", marginBottom: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
                SUBTOTAL: R$ {o.totalVenda.toFixed(2).replace(".", ",")}
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: palette.accent }}>
                VALOR LÍQUIDO: R$ {o.totalVenda.toFixed(2).replace(".", ",")}
              </div>
            </div>

            {/* Observações padrão */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>OBSERVAÇÕES:</div>
              <ol style={{
                paddingLeft: 18, fontSize: 10.5, lineHeight: 1.5, color: "#333",
                border: "1px solid #ddd", padding: "10px 10px 10px 28px", borderRadius: 4,
              }}>
                <li><strong>Reservamo-nos o direito de faturar e entregar 10% a mais ou menos da quantidade solicitada.</strong> (Essa margem é comum na fabricação de sacolas personalizadas).</li>
                <li>Frete Grátis apenas para Marabá - PA e Imperatriz - MA. Para demais regiões o frete é por conta do cliente.</li>
                <li>O prazo de entrega combinado começará a vigorar a partir da arte aprovada e pagamento total ou parcial do pedido.</li>
                <li>Nos pedidos de sacolas cuja especificação de cor não contenha indicação de código Pantone (PMS), poderá haver variação de tonalidade em relação a pedidos anteriores. Tal variação decorre das limitações técnicas do processo de produção e da ausência de referência exata para correspondência de cor. Sendo assim, não responsabilizamos por eventuais diferenças de tonalidade entre os lotes, desde que mantidos dentro dos padrões aceitáveis de variação do setor.</li>
                <li>As caixas personalizadas adquiridas serão enviadas desmontadas, em razão das limitações logísticas e da necessidade de otimização do acondicionamento para transporte. Tal procedimento visa garantir a integridade dos produtos e a redução de custos com frete.</li>
                <li>Ao ser autorizada (por meio eletrônico ou assinado), essa proposta se valida formalmente como CONTRATO DE VENDA.</li>
              </ol>
            </div>

            {/* Forma de pagamento */}
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 32 }}>
              Forma de Pagamento: {formaPagamento}
            </div>

            {/* Assinaturas */}
            <div style={{ display: "flex", justifyContent: "space-around", marginTop: 50, fontSize: 11 }}>
              <div style={{ textAlign: "center", width: "40%" }}>
                <div style={{ borderTop: "1px solid #222", paddingTop: 6 }}>
                  <strong>{vendedor || "VENDEDOR"}</strong>
                  <div>Vendedor(a)</div>
                </div>
              </div>
              <div style={{ textAlign: "center", width: "40%" }}>
                <div style={{ borderTop: "1px solid #222", paddingTop: 6 }}>
                  <strong>{destinatario || "CLIENTE"}</strong>
                  <div>Cliente</div>
                </div>
              </div>
            </div>

            {/* Rodapé */}
            <div style={{
              display: "flex", justifyContent: "space-between", marginTop: 40,
              paddingTop: 12, borderTop: "1px solid #ddd", fontSize: 10, color: "#666",
            }}>
              <span>{dataRodape}</span>
              <span>Página 1 de 1</span>
              <span>www.flordemariaemb.com.br</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Campo pequeno de input pro formulário do orçamento
function OrcField({ label, value, onChange, placeholder }) {
  return (
    <label style={{ display: "block", fontSize: 11, color: palette.inkSoft, fontWeight: 600 }}>
      {label}
      <input
        type="text" value={value || ""} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || ""}
        style={{
          width: "100%", marginTop: 3, padding: "6px 8px", fontSize: 13,
          border: `1px solid ${palette.rule}`, borderRadius: 6, background: "#fff",
          color: palette.ink, fontWeight: 400,
        }}
      />
    </label>
  );
}

// Compara o mesmo pedido em 4 faixas fixas: 300, 500, 1.000, 5.000.
// Útil pro vendedor mostrar pro cliente que "em maior volume sai mais barato".
function ComparadorTiragens({ o, config }) {
  const faixas = [300, 500, 1000, 5000];
  const comparacoes = useMemo(() => {
    return faixas.map((qty) => {
      const orc = calcOrcamento({
        modelCode: o.modelo.code,
        paperId: o.papel.id,
        qty,
        alcaId: o.alca.id,
        coresLogomarca: o.extras.numChapas,
        usaLaminacao: o.componentes.laminacao > 0,
        usaVerniz: o.componentes.verniz > 0,
        usaIlhos: o.componentes.ilhos > 0,
        usaHotStamp: o.componentes.hotChapa > 0 || o.componentes.hotFilme > 0,
        hotLarg: o.componentes.hotChapa > 0 ? (o.extras.chapaInfo.largFinal - 1) : 0,
        hotAlt: o.componentes.hotChapa > 0 ? (o.extras.chapaInfo.altFinal - 1) : 0,
        markup: o.markup,
        desconto: 0,
      }, config);
      return { qty, orc };
    });
  }, [o.modelo.code, o.papel.id, o.alca.id, o.markup, config]);

  const atualQty = o.qty;
  const precoAtual = o.precoVendaUnitComDesconto;

  return (
    <div className="comparador-tiragens" style={{
      marginTop: 20,
      padding: "16px 18px",
      background: palette.accentSoft,
      borderRadius: 10,
      border: `1px solid ${palette.rule}`,
    }}>
      <h3 style={{ ...styles.sectionTitle, marginTop: 0, marginBottom: 12 }}>
        📊 Comparativo de tiragens
      </h3>
      <p style={{ ...styles.helpText, marginTop: 0, marginBottom: 12, fontSize: 13 }}>
        Mesmo pedido em outras quantidades — útil pra mostrar ao cliente o ganho com volume.
      </p>
      <table style={{ ...styles.table, width: "100%", tableLayout: "auto" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "6px 4px", fontSize: 12, color: palette.inkSoft, whiteSpace: "nowrap" }}>Tiragem</th>
            <th style={{ textAlign: "right", padding: "6px 4px", fontSize: 12, color: palette.inkSoft, whiteSpace: "nowrap" }}>Preço/un</th>
            <th style={{ textAlign: "right", padding: "6px 4px", fontSize: 12, color: palette.inkSoft, whiteSpace: "nowrap" }}>Total</th>
            <th style={{ textAlign: "right", padding: "6px 4px", fontSize: 12, color: palette.inkSoft, whiteSpace: "nowrap" }}>Economia</th>
          </tr>
        </thead>
        <tbody>
          {comparacoes.map(({ qty, orc }) => {
            if (orc.erro) return null;
            const preco = orc.precoVendaUnitComDesconto;
            const total = orc.totalVenda;
            const economia = precoAtual - preco; // quanto mais barato que o pedido atual
            const atual = qty === atualQty;
            return (
              <tr key={qty} style={{
                borderBottom: `1px solid ${palette.rule}`,
                background: atual ? palette.card : "transparent",
                fontWeight: atual ? 600 : 400,
              }}>
                <td style={{ padding: "8px 4px", fontSize: 13, whiteSpace: "nowrap" }}>
                  {qty.toLocaleString("pt-BR")}
                  {atual && <span style={{ marginLeft: 4, fontSize: 10, color: palette.accent, fontWeight: 700 }}>(atual)</span>}
                </td>
                <td style={{ padding: "8px 4px", textAlign: "right", fontSize: 13, whiteSpace: "nowrap" }}>
                  {fmtSimple(preco)}
                </td>
                <td style={{ padding: "8px 4px", textAlign: "right", fontSize: 13, whiteSpace: "nowrap" }}>
                  {fmtSimple(total)}
                </td>
                <td style={{ padding: "8px 4px", textAlign: "right", fontSize: 12, whiteSpace: "nowrap", color: economia > 0.01 ? palette.good : (economia < -0.01 ? palette.err : palette.inkSoft) }}>
                  {Math.abs(economia) < 0.01 ? "—" : (economia > 0 ? `-${fmtSimple(economia)}` : `+${fmtSimple(-economia)}`)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// =====================================================================
// CALCULADORA DE PLÁSTICO
// =====================================================================

function getFaixaPlasticoIdx(qty, faixas) {
  for (let i = 0; i < faixas.length; i++) {
    if (qty >= faixas[i].min && qty <= faixas[i].max) return i;
  }
  return -1;
}

// ---------- Buscador de modelo aproximado ----------
// Parseia "22x24x8,5" ou "22x24X8.5" em [22, 24, 8.5]
function parseDim(str) {
  if (!str) return null;
  const parts = String(str).toLowerCase().replace(/,/g, ".").split("x").map(s => Number(s.trim()));
  if (parts.length < 3 || parts.some(n => isNaN(n))) return null;
  return parts; // [L, A, P]
}

// Calcula distância entre dimensões do cliente e modelo (soma de diferenças absolutas).
// Quanto menor, mais parecido. Também devolve os desvios por dimensão.
function distModelo(dimsCliente, dimsModelo) {
  if (!dimsCliente || !dimsModelo) return { dist: Infinity, dL: 0, dA: 0, dP: 0 };
  const [cL, cA, cP] = dimsCliente;
  const [mL, mA, mP] = dimsModelo;
  const dL = mL - cL;
  const dA = mA - cA;
  const dP = mP - cP;
  const dist = Math.abs(dL) + Math.abs(dA) + Math.abs(dP);
  return { dist, dL, dA, dP };
}

// Desenho SVG proporcional da sacola de papel (estilo foto real).
// Sacola branca com alças vermelhas (gorgurão/cordão), vista 3/4 com volume.
// Se `escalaRef` for passada, usa como referência global (permite comparar modelos
// lado a lado — sacolas maiores aparecem maiores).
function SacolaSVG({ dims, size = 70, escalaRef = null }) {
  if (!dims) return null;
  const [larg, alt, prof] = dims;
  // Escala: se há referência global, usa ela; senão normaliza a sacola pra caber no quadro
  const maxDim = escalaRef || Math.max(larg + prof * 0.5, alt + prof * 0.3);
  const scale = (size - 14) / maxDim;
  const L = larg * scale;
  const A = alt * scale;
  const P = prof * scale * 0.55; // vista oblíqua
  const cx = size / 2;
  const cy = size / 2 + 2;
  // Posições:
  const fx = cx - L / 2;
  const fy = cy - A / 2 + P / 2;
  // Lateral direita (profundidade visível)
  const lat = [
    [fx + L, fy],
    [fx + L + P, fy - P],
    [fx + L + P, fy + A - P],
    [fx + L, fy + A],
  ];
  // Topo (abertura da sacola, trapézio em perspectiva)
  const topo = [
    [fx, fy],
    [fx + L, fy],
    [fx + L + P, fy - P],
    [fx + P, fy - P],
  ];
  // Pontos das alças (ilhoses)
  const alcaY = fy - 1;
  const ilhos1 = [fx + L * 0.25, alcaY];
  const ilhos2 = [fx + L * 0.75, alcaY];
  // Altura do arco das alças (proporcional à altura da sacola)
  const alcaAlt = A * 0.35;
  const alcaTopo = alcaY - alcaAlt;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
      {/* Lateral direita (sombra leve) */}
      <polygon points={lat.map(p => p.join(",")).join(" ")}
               fill="#EDE5DE" stroke="#8A7C72" strokeWidth="0.5" strokeLinejoin="round" />
      {/* Topo (abertura interna, mais escuro) */}
      <polygon points={topo.map(p => p.join(",")).join(" ")}
               fill="#C9BFB5" stroke="#8A7C72" strokeWidth="0.5" strokeLinejoin="round" />
      {/* Face frontal (branca) */}
      <rect x={fx} y={fy} width={L} height={A}
            fill="#FFFFFF" stroke="#8A7C72" strokeWidth="0.6" />
      {/* Vinco vertical da dobra lateral esquerda */}
      <line x1={fx + P * 0.3} y1={fy + P * 0.1} x2={fx + P * 0.3} y2={fy + A}
            stroke="#C9BFB5" strokeWidth="0.3" strokeDasharray="1,1" opacity="0.5" />
      {/* Alças vermelhas (cordão/gorgurão) — duas curvas com cor do vinho/vermelho */}
      <path d={`M ${ilhos1[0]} ${ilhos1[1]} Q ${(ilhos1[0] + ilhos2[0]) / 2 - L*0.08} ${alcaTopo} ${ilhos2[0]} ${ilhos2[1]}`}
            fill="none" stroke="#C8102E" strokeWidth="1.3" strokeLinecap="round" />
      <path d={`M ${ilhos1[0]} ${ilhos1[1]} Q ${(ilhos1[0] + ilhos2[0]) / 2 + L*0.08} ${alcaTopo - 1} ${ilhos2[0]} ${ilhos2[1]}`}
            fill="none" stroke="#E63946" strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
      {/* Ilhoses (círculos pequenos prata) */}
      <circle cx={ilhos1[0]} cy={ilhos1[1]} r={1.2} fill="#C0C0C0" stroke="#8A7C72" strokeWidth="0.3" />
      <circle cx={ilhos2[0]} cy={ilhos2[1]} r={1.2} fill="#C0C0C0" stroke="#8A7C72" strokeWidth="0.3" />
    </svg>
  );
}

function ModeloFinder({ config, onSelect }) {
  const [larg, setLarg] = useState("");
  const [alt, setAlt]   = useState("");
  const [prof, setProf] = useState("");

  const dimsCliente = [Number(larg), Number(alt), Number(prof)];
  const temBusca = larg !== "" && alt !== "" && prof !== "" &&
                   !dimsCliente.some(n => isNaN(n) || n <= 0);

  // Busca os modelos ordenados por proximidade
  const resultados = useMemo(() => {
    if (!temBusca) return [];
    return config.modelos
      .map((m) => {
        const dims = parseDim(m.dim);
        if (!dims) return null;
        const d = distModelo(dimsCliente, dims);
        return { modelo: m, dims, ...d };
      })
      .filter(Boolean)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 5);
  }, [larg, alt, prof, config.modelos]);

  // Pra cada resultado, calcula o preço de referência: Offset 180g, 1000un, cordão atacado
  const precoReferencia = (modelCode) => {
    const orc = calcOrcamento({
      modelCode,
      paperId: "offset_180",
      qty: 1000,
      alcaId: "cordao",
      coresLogomarca: 1,
      usaLaminacao: false,
      usaVerniz: false,
      usaIlhos: false,
      usaHotStamp: false,
      hotLarg: 0, hotAlt: 0,
      markup: config.markupPadrao,
      desconto: 0,
    }, config);
    return orc?.precoVendaUnit || 0;
  };

  return (
    <div className="app-card" style={styles.card}>
      <h2 style={styles.cardTitle}>Buscar modelo aproximado</h2>
      <p style={styles.subtle}>
        Digite as dimensões da sacola do cliente (ou da concorrência) e o sistema
        mostra os 5 modelos da Flor de Maria mais próximos — com preço de referência
        em Offset 180g, 1.000un, alça cordão (atacado).
      </p>

      <div style={{ ...styles.row2, marginTop: 16 }}>
        <Field label="Largura (cm)" small>
          <input type="number" min="0" step="0.5" style={styles.input}
                 value={larg} onChange={(e) => setLarg(e.target.value)}
                 placeholder="ex: 22" />
        </Field>
        <Field label="Altura (cm)" small>
          <input type="number" min="0" step="0.5" style={styles.input}
                 value={alt} onChange={(e) => setAlt(e.target.value)}
                 placeholder="ex: 24" />
        </Field>
        <Field label="Profundidade (cm)" small>
          <input type="number" min="0" step="0.5" style={styles.input}
                 value={prof} onChange={(e) => setProf(e.target.value)}
                 placeholder="ex: 8.5" />
        </Field>
      </div>

      {!temBusca && (
        <p style={{ ...styles.helpText, marginTop: 20 }}>
          Preencha os 3 campos acima para ver os modelos mais parecidos.
        </p>
      )}

      {temBusca && resultados.length > 0 && (() => {
        // Calcula a escala comum: a maior dimensão aparente entre todos os modelos
        const escalaRef = Math.max(...resultados.map(r => {
          const [L, A, P] = r.dims;
          return Math.max(L + P * 0.5, A + P * 0.3);
        }));
        return (
        <>
          <h3 style={{ ...styles.sectionTitle, marginTop: 24 }}>
            5 modelos mais próximos de {larg}×{alt}×{prof} cm
          </h3>
          <table className="app-table" style={styles.table}>
            <thead>
              <tr>
                <th style={{ textAlign: "center", padding: "8px", fontSize: 13, color: palette.inkSoft, width: 40 }}>#</th>
                <th style={{ textAlign: "center", padding: "8px", fontSize: 13, color: palette.inkSoft, width: 80 }}>Visual</th>
                <th style={{ textAlign: "left", padding: "8px", fontSize: 13, color: palette.inkSoft }}>Modelo</th>
                <th style={{ textAlign: "left", padding: "8px", fontSize: 13, color: palette.inkSoft }}>Dimensões</th>
                <th style={{ textAlign: "left", padding: "8px", fontSize: 13, color: palette.inkSoft }}>Diferença</th>
                <th style={{ textAlign: "right", padding: "8px", fontSize: 13, color: palette.inkSoft }}>Preço ref.</th>
              </tr>
            </thead>
            <tbody>
              {resultados.map((r, i) => {
                const preco = precoReferencia(r.modelo.code);
                const sinal = (v) => v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1);
                const exato = r.dist < 0.1;
                return (
                  <tr key={r.modelo.code} style={{
                    borderBottom: `1px solid ${palette.rule}`,
                    background: i === 0 ? palette.accentSoft : "transparent",
                  }}>
                    <td style={{ padding: "10px 8px", fontWeight: 600, textAlign: "center" }}>
                      {i === 0 && exato ? "✓" : i + 1}
                    </td>
                    <td style={{ padding: "6px 8px", textAlign: "center" }}>
                      <div style={{ display: "inline-block" }}>
                        <SacolaSVG dims={r.dims} size={60} escalaRef={escalaRef} />
                      </div>
                    </td>
                    <td style={{ padding: "10px 8px", fontWeight: 600 }}>
                      {r.modelo.code}
                    </td>
                    <td style={{ padding: "10px 8px", fontSize: 14 }}>
                      {r.modelo.dim} cm
                    </td>
                    <td style={{ padding: "10px 8px", fontSize: 13, color: palette.inkSoft }}>
                      {exato
                        ? <strong style={{ color: palette.good }}>combinação exata</strong>
                        : `L ${sinal(r.dL)} · A ${sinal(r.dA)} · P ${sinal(r.dP)}`
                      }
                    </td>
                    <td style={{ padding: "10px 8px", textAlign: "right", fontWeight: 600 }}>
                      {preco > 0 ? fmtSimple(preco) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p style={{ ...styles.helpText, marginTop: 8, fontSize: 12, fontStyle: "italic" }}>
            As ilustrações são proporcionais — sacolas maiores aparecem maiores que as pequenas, permitindo comparação visual.
          </p>
          <p style={{ ...styles.helpText, marginTop: 14, fontSize: 13 }}>
            <strong>Como ler:</strong> a diferença mostra o quanto cada modelo cresce (+) ou diminui (−) em relação à sacola do cliente. Preço de referência: Offset 180g, 1.000un, alça cordão atacado — ajuste depois na aba <strong>Sacola de papel</strong> conforme o pedido real.
          </p>
        </>
        );
      })()}
    </div>
  );
}

function calcOrcamentoPlastico(input, config) {
  const { categoriaId, modelCode, qty, cores, lados, desconto } = input;
  const cat = config.plasticCategorias.find((c) => c.id === categoriaId);
  if (!cat) return { erro: "Categoria não encontrada" };

  const modelo = cat.modelos.find((m) => m.code === modelCode);
  if (!modelo) return { erro: "Modelo não encontrado" };

  const faixaMin = cat.faixas[0].min;
  if (qty < faixaMin) {
    return { erro: `Quantidade mínima desta categoria: ${faixaMin.toLocaleString("pt-BR")} unidades` };
  }

  const faixaIdx = getFaixaPlasticoIdx(qty, cat.faixas);
  if (faixaIdx === -1) return { erro: "Quantidade fora das faixas cadastradas" };

  const precoBase = modelo.precos[faixaIdx];
  if (precoBase == null || precoBase === 0) {
    return {
      erro: `Sem preço cadastrado para "${cat.nome} → ${modelo.code}". Vá em Configurações para preencher.`,
    };
  }

  const ladosEfetivos = cat.pinturaApenasUmLado ? 1 : Math.max(1, lados);
  // A 1ª cor já está inclusa no preço base da tabela. Só cobra pelas cores
  // EXTRAS (a partir da 2ª cor em diante).
  const coresExtras = Math.max(0, (cores || 0) - 1);
  const custoPintura = coresExtras * ladosEfetivos * config.pinturaPorCorPorLado;

  const precoUnitarioBruto = precoBase + custoPintura;
  const precoUnitarioFinal = precoUnitarioBruto * (1 - desconto);
  const totalPedido = precoUnitarioFinal * qty;

  return {
    cat, modelo, qty, faixaIdx, faixa: cat.faixas[faixaIdx],
    cores, lados: ladosEfetivos,
    componentes: { base: precoBase, pintura: custoPintura },
    precoUnitarioBruto,
    precoUnitarioFinal,
    totalPedido,
    desconto,
  };
}

function PlasticCalculator({ config, admin }) {
  const [categoriaId, setCategoriaId] = useState(config.plasticCategorias[0].id);
  const cat = config.plasticCategorias.find((c) => c.id === categoriaId);
  const [modelCode, setModelCode] = useState(cat.modelos[0]?.code || "");
  const [qty, setQty]         = useState(String(cat.faixas[0].min));
  const [cores, setCores]     = useState(1);
  const [lados, setLados]     = useState(1);
  const [desconto, setDesconto] = useState(0);
  const [verCores, setVerCores] = useState(false);

  // Reset model and qty when category changes
  const onCategoriaChange = (id) => {
    setCategoriaId(id);
    const novaCat = config.plasticCategorias.find((c) => c.id === id);
    setModelCode(novaCat.modelos[0]?.code || "");
    setQty(String(novaCat.faixas[0].min));
    setVerCores(false);
  };

  const orcamento = useMemo(() =>
    calcOrcamentoPlastico({
      categoriaId, modelCode, qty: Number(qty) || 0, cores, lados, desconto,
    }, config),
  [categoriaId, modelCode, qty, cores, lados, desconto, config]);

  return (
    <div className="app-calc-grid" style={styles.calcGrid}>
      {/* COLUNA ESQUERDA: FORM */}
      <section className="app-card" style={styles.card}>
        <h2 style={styles.cardTitle}>Pedido — sacola de plástico</h2>

        <Field label="Categoria">
          <select style={styles.input} value={categoriaId}
                  onChange={(e) => onCategoriaChange(e.target.value)}>
            {config.plasticCategorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </Field>

        <Field label="Modelo">
          <select style={styles.input} value={modelCode}
                  onChange={(e) => setModelCode(e.target.value)}>
            {cat.modelos.map((m) => (
              <option key={m.code} value={m.code}>{m.code} — {m.dim}</option>
            ))}
          </select>
        </Field>

        <Field label="Quantidade">
          <input type="number" min="0" step="100" style={styles.input}
                 value={qty} onChange={(e) => setQty(e.target.value)} />
          <small style={styles.hint}>
            Faixas: {cat.faixas.map((f) => f.label).join(" · ")}
          </small>
        </Field>

        <h3 style={styles.sectionTitle}>Pintura</h3>

        <div style={styles.row2}>
          <Field label="Número de cores" small>
            <input type="number" min="0" max="8" step="1" style={styles.input}
                   value={cores} onChange={(e) => setCores(Math.max(0, Number(e.target.value) || 0))} />
          </Field>
          <Field label={cat.pinturaApenasUmLado ? "Lados (somente 1)" : "Lados"} small>
            <select style={styles.input}
                    value={cat.pinturaApenasUmLado ? 1 : lados}
                    disabled={cat.pinturaApenasUmLado}
                    onChange={(e) => setLados(Number(e.target.value))}>
              <option value={1}>1 lado</option>
              <option value={2}>2 lados</option>
            </select>
          </Field>
        </div>
        <small style={styles.hint}>
          A 1ª cor já está inclusa. Acréscimo de {fmt(config.pinturaPorCorPorLado)} por cor extra por lado (a partir da 2ª cor).
        </small>

        {/* Cores disponíveis — expansível, só mostra ao clicar */}
        {(cat.cores?.length > 0 || cat.observacoes?.length > 0) && (
          <div style={styles.coresWrap}>
            <button style={styles.coresToggle}
                    onClick={() => setVerCores(!verCores)}>
              {verCores ? "▾" : "▸"} Ver cores disponíveis e observações
            </button>
            {verCores && (
              <div style={styles.coresBox}>
                {cat.cores?.length > 0 && (
                  <>
                    <div style={styles.coresLabel}>Cores disponíveis ({cat.cores.length})</div>
                    <div style={styles.coresList}>
                      {cat.cores.map((c) => (
                        <span key={c} style={styles.corChip}>{c}</span>
                      ))}
                    </div>
                  </>
                )}
                {cat.observacoes?.length > 0 && (
                  <>
                    <div style={{ ...styles.coresLabel, marginTop: 12 }}>Observações</div>
                    <ul style={styles.obsList}>
                      {cat.observacoes.map((o, i) => (
                        <li key={i} style={styles.obsItem}>{o}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {admin && (
          <>
            <h3 style={styles.sectionTitle}>Desconto</h3>
            <Field label={`Desconto: ${(desconto * 100).toFixed(0)}%`}>
              <input type="range" min="0" max="0.5" step="0.01"
                     value={desconto} onChange={(e) => setDesconto(Number(e.target.value))}
                     style={styles.slider} />
              <small style={styles.hint}>
                Os preços de tabela já são preço de venda final. Use o desconto para negociações pontuais.
              </small>
            </Field>
          </>
        )}
      </section>

      {/* COLUNA DIREITA: RESULTADO */}
      <section className="app-card" style={{ ...styles.card, ...styles.resultCard }}>
        {orcamento.erro
          ? <p style={styles.error}>{orcamento.erro}</p>
          : <ResultadoPlastico o={orcamento} config={config} admin={admin} />
        }
      </section>
    </div>
  );
}

function ResultadoPlastico({ o, config, admin }) {
  // A 1ª cor já está inclusa no preço base — só as extras entram na conta.
  const coresExtras = Math.max(0, (o.cores || 0) - 1);
  const totalPintura = coresExtras * o.lados;
  return (
    <>
      <h2 style={styles.cardTitle}>Resultado</h2>
      <p style={styles.subtle}>
        {o.cat.nome} · {o.modelo.code} ({o.modelo.dim}) · {o.qty.toLocaleString("pt-BR")} un.
      </p>

      <h3 style={styles.sectionTitle}>Composição do preço por sacola</h3>
      <table className="app-table" style={styles.table}>
        <tbody>
          <tr>
            <td style={styles.tdLabel}>
              Sacola pronta
              <div style={styles.tdHint}>preço de tabela · faixa {o.faixa.label}</div>
            </td>
            <td style={styles.tdVal}>{fmt(o.componentes.base)}</td>
          </tr>
          <tr>
            <td style={styles.tdLabel}>
              Pintura (cores extras)
              <div style={styles.tdHint}>
                {o.cores} cor{o.cores !== 1 ? "es" : ""} selecionada{o.cores !== 1 ? "s" : ""} — 1ª inclusa, {coresExtras} extra{coresExtras !== 1 ? "s" : ""} × {o.lados} lado{o.lados > 1 ? "s" : ""} = {totalPintura} × {fmt(config.pinturaPorCorPorLado)}
              </div>
            </td>
            <td style={styles.tdVal}>{fmt(o.componentes.pintura)}</td>
          </tr>
          <tr style={styles.trTotal}>
            <td style={styles.tdLabel}><strong>Subtotal por sacola</strong></td>
            <td style={styles.tdVal}><strong>{fmt(o.precoUnitarioBruto)}</strong></td>
          </tr>
          {admin && o.desconto > 0 && (
            <tr>
              <td style={styles.tdLabel}>Desconto de {(o.desconto * 100).toFixed(0)}%</td>
              <td style={styles.tdVal}>-{fmt(o.precoUnitarioBruto * o.desconto)}</td>
            </tr>
          )}
        </tbody>
      </table>

      <div style={styles.priceBox}>
        <div style={styles.priceLabel}>Preço final por sacola</div>
        <div style={styles.priceValue}>{fmtSimple(o.precoUnitarioFinal)}</div>
        <div style={styles.priceTotal}>
          Total do pedido: <strong>{fmtSimple(o.totalPedido)}</strong>
        </div>
      </div>
    </>
  );
}

// ---------- Hub de Cotação (com sub-abas) ----------

function QuotationHub({ config, onUpdate }) {
  const [subTab, setSubTab] = useState("papel");

  return (
    <div style={styles.quotWrap}>
      <div style={styles.subTabs}>
        <button
          style={{ ...styles.subTabBtn, ...(subTab === "papel" ? styles.subTabBtnActive : {}) }}
          onClick={() => setSubTab("papel")}>
          Cotação de papel
        </button>
        <button
          style={{ ...styles.subTabBtn, ...(subTab === "alca" ? styles.subTabBtnActive : {}) }}
          onClick={() => setSubTab("alca")}>
          Cotação de alça
        </button>
        <button
          style={{ ...styles.subTabBtn, ...(subTab === "hot" ? styles.subTabBtnActive : {}) }}
          onClick={() => setSubTab("hot")}>
          Hot stamping
        </button>
      </div>

      {subTab === "papel" && <PaperQuotation config={config} onUpdate={onUpdate} />}
      {subTab === "alca"  && <AlcaQuotation  config={config} onUpdate={onUpdate} />}
      {subTab === "hot"   && <HotStampingQuotation config={config} />}
    </div>
  );
}

// ---------- Cotação de alça ----------

function AlcaQuotation({ config, onUpdate }) {
  const [alcaName, setAlcaName]         = useState("");
  const [pesoTotal, setPesoTotal]       = useState("");
  const [qtdMilheiros, setQtdMilheiros] = useState("1");
  const [precoMilheiro, setPrecoMilheiro] = useState("");
  const [tarifaFrete, setTarifaFrete]   = useState(String(config.tarifaFrete));
  const [showSaved, setShowSaved]       = useState(false);
  const pesoTotalNum = Number(pesoTotal) || 0;
  const qtdMilheirosNum = Number(qtdMilheiros) || 1;
  const precoMilheiroNum = Number(precoMilheiro) || 0;
  const tarifaFreteNum = Number(tarifaFrete) || 0;

  // Cálculos
  const freteTotal       = pesoTotalNum * tarifaFreteNum;
  const milheiros        = Math.max(1, qtdMilheirosNum);
  const fretePorMilheiro = freteTotal / milheiros;
  const milheiroComFrete = precoMilheiroNum + fretePorMilheiro;
  const custoPorAlca     = milheiroComFrete / 1000;
  const custoPorSacola   = custoPorAlca * ALCAS_POR_SACOLA;
  const valido           = milheiroComFrete > 0;

  const salvarComoAlca = () => {
    if (!alcaName.trim()) {
      alert("Dê um nome para a alça antes de cadastrar");
      return;
    }
    if (!valido) {
      alert("Preencha os campos da cotação corretamente");
      return;
    }
    const nova = {
      id: `alca_${Date.now()}`,
      nome: alcaName.trim(),
      custo: Number(custoPorSacola.toFixed(4)),
      precoMilheiro: Number(milheiroComFrete.toFixed(2)),
    };
    const novaConfig = { ...config, alcas: [...config.alcas, nova] };
    onUpdate(novaConfig);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  return (
    <>
      <div style={styles.quotIntro}>
        <h2 style={styles.cardTitle}>Cotação de alça</h2>
        <p style={styles.subtle}>
          Calcule o preço do milheiro com frete incluso e o custo por sacola (cada sacola usa {ALCAS_POR_SACOLA} alças).
        </p>
      </div>

      <div style={styles.quotGrid}>
        {/* FORM */}
        <section className="app-card" style={styles.card}>
          <h3 style={styles.sectionTitle}>Dados da proposta</h3>

          <Field label="Nome da alça (descrição)">
            <input type="text" style={styles.input}
                   placeholder="Ex: Cordão Encerado 4mm Vermelho"
                   value={alcaName} onChange={(e) => setAlcaName(e.target.value)} />
          </Field>

          <div style={styles.row2}>
            <Field label="Peso total (kg)" small>
              <input type="number" min="0" step="0.01" style={styles.input}
                     value={pesoTotal}
                     onChange={(e) => setPesoTotal(e.target.value)} />
            </Field>
            <Field label="Quantidade de milheiros" small>
              <input type="number" min="1" step="1" style={styles.input}
                     value={qtdMilheiros}
                     onChange={(e) => setQtdMilheiros(e.target.value)} />
            </Field>
          </div>

          <Field label="Preço por milheiro (R$)">
            <input type="number" min="0" step="0.01" style={styles.input}
                   value={precoMilheiro}
                   onChange={(e) => setPrecoMilheiro(e.target.value)} />
            <small style={styles.hint}>Valor cobrado pelo fornecedor por mil unidades de alça</small>
          </Field>

          <Field label="Tarifa do frete (R$/kg)">
            <input type="number" min="0" step="0.01" style={styles.input}
                   value={tarifaFrete}
                   onChange={(e) => setTarifaFrete(e.target.value)} />
            <small style={styles.hint}>Padrão: R$ 1,40/kg (configurável)</small>
          </Field>

          <p style={styles.helpText}>
            ⓘ Se a alça vier sem frete (retirada na fábrica ou frete grátis), basta deixar peso total ou tarifa em zero.
          </p>
        </section>

        {/* RESULT */}
        <section className="app-card" style={styles.card}>
          <h3 style={styles.sectionTitle}>Cálculo passo a passo</h3>

          <table className="app-table" style={styles.table}>
            <tbody>
              <tr>
                <td style={styles.tdLabel}>
                  Frete total
                  <div style={styles.tdHint}>{pesoTotalNum.toLocaleString("pt-BR")} kg × {fmtSimple(tarifaFreteNum)}</div>
                </td>
                <td style={styles.tdVal}>{fmtSimple(freteTotal)}</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>
                  Frete por milheiro
                  <div style={styles.tdHint}>{fmtSimple(freteTotal)} ÷ {milheiros} milheiro{milheiros > 1 ? "s" : ""}</div>
                </td>
                <td style={styles.tdVal}>{fmtSimple(fretePorMilheiro)}</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>
                  Milheiro com frete
                  <div style={styles.tdHint}>{fmtSimple(precoMilheiroNum)} + {fmtSimple(fretePorMilheiro)}</div>
                </td>
                <td style={styles.tdVal}>{fmtSimple(milheiroComFrete)}</td>
              </tr>
              <tr style={styles.trTotal}>
                <td style={styles.tdLabel}>
                  <strong>Custo por alça</strong>
                  <div style={styles.tdHint}>{fmtSimple(milheiroComFrete)} ÷ 1.000</div>
                </td>
                <td style={styles.tdVal}><strong>{fmt(custoPorAlca)}</strong></td>
              </tr>
              <tr style={styles.trTotal}>
                <td style={styles.tdLabel}>
                  <strong>Custo por sacola</strong>
                  <div style={styles.tdHint}>{ALCAS_POR_SACOLA} alças × {fmt(custoPorAlca)}</div>
                </td>
                <td style={styles.tdVal}><strong>{fmt(custoPorSacola)}</strong></td>
              </tr>
            </tbody>
          </table>

          {valido && (
            <>
              <div style={styles.btnRow}>
                <button style={styles.btnPrimary}
                        onClick={salvarComoAlca}>
                  + Cadastrar como alça nova
                </button>
                {showSaved && <span style={styles.savedHint}>✓ Cadastrada em "Configurações &gt; Alças"</span>}
              </div>
              <p style={styles.helpText}>
                ⓘ A alça será cadastrada com o custo por sacola já incluindo as 2 alças e o frete diluído.
              </p>
            </>
          )}
        </section>
      </div>
    </>
  );
}

// ---------- Cotação avulsa de hot stamping ----------

function HotStampingQuotation({ config }) {
  const [larg, setLarg] = useState("5");
  const [alt, setAlt]   = useState("3");
  const [qty, setQty]   = useState("1000");
  const [ladosFilme, setLadosFilme] = useState(2);
  const largNum = Number(larg) || 0;
  const altNum  = Number(alt)  || 0;
  const qtyNum  = Number(qty)  || 0;

  const chapaInfo = useMemo(() => calcChapa(largNum, altNum, config), [largNum, altNum, config]);
  const filmeInfo = useMemo(() =>
    calcFilmePorSacola(largNum, altNum, config, ladosFilme),
  [largNum, altNum, ladosFilme, config]);

  const qtyValido = qtyNum > 0;
  const hotMarkup = Number(config.hotStampMarkup) || 1;
  const chapaCustoBase = qtyValido ? chapaInfo.custo / qtyNum : 0;
  const filmeCustoBase = filmeInfo.custo;
  const chapaPorSacola = chapaCustoBase * hotMarkup;
  const filmePorSacola = filmeCustoBase * hotMarkup;
  const totalPorSacola = chapaPorSacola + filmePorSacola;
  const totalPedido = totalPorSacola * qtyNum;

  return (
    <>
      <div style={styles.quotIntro}>
        <h2 style={styles.cardTitle}>Cotação avulsa de hot stamping</h2>
        <p style={styles.subtle}>
          Calcule o custo do hot stamping isoladamente, sem embutir em um pedido de sacola. Útil para orçamento avulso ou para conferência.
        </p>
      </div>

      <div style={styles.quotGrid}>
        {/* FORM */}
        <section className="app-card" style={styles.card}>
          <h3 style={styles.sectionTitle}>Arte e tiragem</h3>

          <div style={styles.row2}>
            <Field label="Largura da arte (cm)" small>
              <input type="number" min="0" step="0.1" style={styles.input}
                     value={larg}
                     onChange={(e) => setLarg(e.target.value)} />
            </Field>
            <Field label="Altura da arte (cm)" small>
              <input type="number" min="0" step="0.1" style={styles.input}
                     value={alt}
                     onChange={(e) => setAlt(e.target.value)} />
            </Field>
          </div>

          <Field label="Tiragem (quantidade de sacolas)">
            <input type="number" min="1" step="100" style={styles.input}
                   value={qty}
                   onChange={(e) => setQty(e.target.value)} />
            <small style={styles.hint}>Usada apenas para diluir o custo da chapa por sacola</small>
          </Field>

          <Field label="Lados da sacola com impressão">
            <select style={styles.input}
                    value={ladosFilme}
                    onChange={(e) => setLadosFilme(Number(e.target.value))}>
              <option value={1}>1 lado</option>
              <option value={2}>2 lados (padrão)</option>
            </select>
            <small style={styles.hint}>
              A chapa é a mesma nos dois casos — só o consumo de filme muda
            </small>
          </Field>

          <p style={styles.helpText}>
            ⓘ Os parâmetros da chapa (Nova Clicheria) e da bobina de filme vêm de <strong>Configurações → Hot stamping</strong>.
          </p>
        </section>

        {/* RESULT */}
        <section className="app-card" style={styles.card}>
          <h3 style={styles.sectionTitle}>Chapa (custo total do pedido)</h3>
          <table className="app-table" style={styles.table}>
            <tbody>
              <tr>
                <td style={styles.tdLabel}>
                  Área da chapa
                  <div style={styles.tdHint}>
                    ({largNum} + 1) × ({altNum} + 1) = {(chapaInfo.largFinal * chapaInfo.altFinal).toFixed(2)} cm² → ⌈{chapaInfo.area}⌉ (0,5 cm de borda em cada lado)
                  </div>
                </td>
                <td style={styles.tdVal}>{chapaInfo.area} cm²</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>
                  Preço da chapa
                  <div style={styles.tdHint}>Nova Clicheria — zinco 3,0mm</div>
                </td>
                <td style={styles.tdVal}>{fmtSimple(chapaInfo.custoBase || 0)}</td>
              </tr>
              {(chapaInfo.frete || 0) > 0 && (
                <tr>
                  <td style={styles.tdLabel}>
                    Frete da chapa
                    <div style={styles.tdHint}>envio da clicheria</div>
                  </td>
                  <td style={styles.tdVal}>{fmtSimple(chapaInfo.frete)}</td>
                </tr>
              )}
              <tr style={styles.trTotal}>
                <td style={styles.tdLabel}>
                  <strong>Custo total da chapa</strong>
                  <div style={styles.tdHint}>preço + frete</div>
                </td>
                <td style={styles.tdVal}><strong>{fmtSimple(chapaInfo.custo)}</strong></td>
              </tr>
              {qtyValido && (
                <>
                  <tr>
                    <td style={styles.tdLabel}>
                      Diluída pela tiragem (custo)
                      <div style={styles.tdHint}>{fmtSimple(chapaInfo.custo)} ÷ {qtyNum.toLocaleString("pt-BR")} un.</div>
                    </td>
                    <td style={styles.tdVal}>{fmt(chapaCustoBase)} <span style={styles.tdHint}>/ sacola</span></td>
                  </tr>
                  <tr style={styles.trTotal}>
                    <td style={styles.tdLabel}>
                      Com markup {hotMarkup}x
                      <div style={styles.tdHint}>cobre mão de obra, energia e lucro</div>
                    </td>
                    <td style={styles.tdVal}><strong>{fmt(chapaPorSacola)}</strong> <span style={styles.tdHint}>/ sacola</span></td>
                  </tr>
                </>
              )}
            </tbody>
          </table>

          <h3 style={styles.sectionTitle}>Filme (custo por sacola)</h3>
          <table className="app-table" style={styles.table}>
            <tbody>
              <tr>
                <td style={styles.tdLabel}>
                  Filme por batida
                  <div style={styles.tdHint}>
                    largura bobina ({(config.hotFilme.largura_mm/10).toFixed(0)}cm) × altura arte ({altNum}cm)
                  </div>
                </td>
                <td style={styles.tdVal}>{(filmeInfo.areaFilmeBatida || 0).toFixed(0)} cm²</td>
              </tr>
              {(config.hotFilme.aproveitamento_sobra || 0) > 0 && (
                <tr>
                  <td style={styles.tdLabel}>
                    Após {((config.hotFilme.aproveitamento_sobra || 0) * 100).toFixed(0)}% de aproveitamento da sobra
                    <div style={styles.tdHint}>reutilizada em outros pedidos</div>
                  </td>
                  <td style={styles.tdVal}>{(filmeInfo.areaEfetivaBatida || 0).toFixed(0)} cm²</td>
                </tr>
              )}
              <tr>
                <td style={styles.tdLabel}>
                  Filme por sacola
                  <div style={styles.tdHint}>{(filmeInfo.areaEfetivaBatida || 0).toFixed(0)} cm² × {ladosFilme} batida{ladosFilme > 1 ? "s" : ""}</div>
                </td>
                <td style={styles.tdVal}>{(filmeInfo.areaFilmeSacola || 0).toFixed(0)} cm²</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>
                  Custo do filme por cm²
                  <div style={styles.tdHint}>
                    {fmtSimple(config.hotFilme.preco_total)} ÷ {((config.hotFilme.largura_mm/10)*(config.hotFilme.comprimento_m*100)).toLocaleString("pt-BR")} cm²
                  </div>
                </td>
                <td style={styles.tdVal}>{fmt(filmeInfo.custoPorCm2 || 0)}</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>
                  Filme por sacola (custo)
                  <div style={styles.tdHint}>com {(config.hotFilme.margem_sobra * 100).toFixed(0)}% de sobra</div>
                </td>
                <td style={styles.tdVal}>{fmt(filmeCustoBase)}</td>
              </tr>
              <tr style={styles.trTotal}>
                <td style={styles.tdLabel}>
                  <strong>Com markup {hotMarkup}x</strong>
                  <div style={styles.tdHint}>cobre mão de obra, energia e lucro</div>
                </td>
                <td style={styles.tdVal}><strong>{fmt(filmePorSacola)}</strong></td>
              </tr>
            </tbody>
          </table>

          {qtyValido && (
            <div style={styles.priceBox}>
              <div style={styles.priceLabel}>Custo total do hot stamping</div>
              <div style={styles.priceValue}>{fmtSimple(totalPorSacola)}<span style={{ fontSize: 16, opacity: 0.7 }}> / sacola</span></div>
              <div style={styles.priceTotal}>
                No pedido de {qtyNum.toLocaleString("pt-BR")} un.: <strong>{fmtSimple(totalPedido)}</strong>
              </div>
              <div style={styles.priceProfit}>
                Chapa {fmtSimple(chapaInfo.custo)} + Filme {fmtSimple(filmePorSacola * qty)}
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

// ---------- Cotação de papel ----------

function PaperQuotation({ config, onUpdate }) {
  const [paperName, setPaperName]       = useState("");
  const [pesoTotal, setPesoTotal]       = useState("");
  const [qtdPacotes, setQtdPacotes]     = useState("1");
  const [precoPacote, setPrecoPacote]   = useState("");
  const [folhasPacote, setFolhasPacote] = useState("125");
  const [tarifaFrete, setTarifaFrete]   = useState(String(config.tarifaFrete));
  const [showSaved, setShowSaved]       = useState(false);
  const pesoTotalNum = Number(pesoTotal) || 0;
  const qtdPacotesNum = Number(qtdPacotes) || 1;
  const precoPacoteNum = Number(precoPacote) || 0;
  const folhasPacoteNum = Number(folhasPacote) || 1;
  const tarifaFreteNum = Number(tarifaFrete) || 0;

  // Cálculos
  const freteTotal       = pesoTotalNum * tarifaFreteNum;
  const pacotes          = Math.max(1, qtdPacotesNum);
  const fretePorPacote   = freteTotal / pacotes;
  const pacoteComFrete   = precoPacoteNum + fretePorPacote;
  const folhasUnit       = Math.max(1, folhasPacoteNum);
  const custoPorFolha    = pacoteComFrete / folhasUnit;
  const valido           = custoPorFolha > 0;

  // Custo por sacola para cada modelo (para vendedor visualizar)
  // Papel novo sendo cotado tem apenas 1 preço (custoPorFolha) — o vendedor pode
  // depois cadastrar folha 64/66 separado em Configurações se quiser.
  const custosPorModelo = config.modelos.map((m) => {
    const sf = m.sacolasPorFolha || 1;
    const custoPapelImp = (custoPorFolha + (config.impressaoPorFolha || 0.15)) / sf;
    return { ...m, custoPapelImp };
  }).sort((a, b) => a.custoPapelImp - b.custoPapelImp);

  const salvarComoPapel = () => {
    if (!paperName.trim()) {
      alert("Dê um nome para o papel antes de cadastrar");
      return;
    }
    if (!valido) {
      alert("Preencha os campos da cotação corretamente");
      return;
    }
    const novo = {
      id: `papel_${Date.now()}`,
      nome: paperName.trim(),
      preco: Number(custoPorFolha.toFixed(4)),
    };
    const novaConfig = { ...config, papeis: [...config.papeis, novo] };
    onUpdate(novaConfig);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  return (
    <>
      <div style={styles.quotIntro}>
        <h2 style={styles.cardTitle}>Cotação de papel</h2>
        <p style={styles.subtle}>
          Calcule o custo final por folha (com frete incluso) a partir dos dados da proposta comercial do fornecedor.
        </p>
      </div>

      <div style={styles.quotGrid}>
        {/* FORM */}
        <section className="app-card" style={styles.card}>
          <h3 style={styles.sectionTitle}>Dados da proposta</h3>

          <Field label="Nome do papel (descrição)">
            <input type="text" style={styles.input}
                   placeholder="Ex: Burano Black Nero 180g 70x100"
                   value={paperName} onChange={(e) => setPaperName(e.target.value)} />
          </Field>

          <div style={styles.row2}>
            <Field label="Peso total (kg)" small>
              <input type="number" min="0" step="0.01" style={styles.input}
                     value={pesoTotal}
                     onChange={(e) => setPesoTotal(e.target.value)} />
            </Field>
            <Field label="Quantidade de pacotes" small>
              <input type="number" min="1" step="1" style={styles.input}
                     value={qtdPacotes}
                     onChange={(e) => setQtdPacotes(e.target.value)} />
            </Field>
          </div>

          <div style={styles.row2}>
            <Field label="Preço por pacote (R$)" small>
              <input type="number" min="0" step="0.01" style={styles.input}
                     value={precoPacote}
                     onChange={(e) => setPrecoPacote(e.target.value)} />
            </Field>
            <Field label="Folhas por pacote" small>
              <input type="number" min="1" step="1" style={styles.input}
                     value={folhasPacote}
                     onChange={(e) => setFolhasPacote(e.target.value)} />
            </Field>
          </div>

          <Field label="Tarifa do frete (R$/kg)">
            <input type="number" min="0" step="0.01" style={styles.input}
                   value={tarifaFrete}
                   onChange={(e) => setTarifaFrete(e.target.value)} />
            <small style={styles.hint}>Padrão: R$ 1,40/kg (configurável)</small>
          </Field>

          <p style={styles.helpText}>
            ⓘ Os campos seguem o padrão da proposta comercial. Se a proposta tem mais de um item de papel, faça uma cotação por vez.
          </p>
        </section>

        {/* RESULT */}
        <section className="app-card" style={styles.card}>
          <h3 style={styles.sectionTitle}>Cálculo passo a passo</h3>

          <table className="app-table" style={styles.table}>
            <tbody>
              <tr>
                <td style={styles.tdLabel}>
                  Frete total
                  <div style={styles.tdHint}>{pesoTotalNum.toLocaleString("pt-BR")} kg × {fmtSimple(tarifaFreteNum)}</div>
                </td>
                <td style={styles.tdVal}>{fmtSimple(freteTotal)}</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>
                  Frete por pacote
                  <div style={styles.tdHint}>{fmtSimple(freteTotal)} ÷ {pacotes} pacotes</div>
                </td>
                <td style={styles.tdVal}>{fmtSimple(fretePorPacote)}</td>
              </tr>
              <tr>
                <td style={styles.tdLabel}>
                  Pacote com frete
                  <div style={styles.tdHint}>{fmtSimple(precoPacoteNum)} + {fmtSimple(fretePorPacote)}</div>
                </td>
                <td style={styles.tdVal}>{fmtSimple(pacoteComFrete)}</td>
              </tr>
              <tr style={styles.trTotal}>
                <td style={styles.tdLabel}>
                  <strong>Custo por folha</strong>
                  <div style={styles.tdHint}>{fmtSimple(pacoteComFrete)} ÷ {folhasUnit} folhas</div>
                </td>
                <td style={styles.tdVal}><strong>{fmt(custoPorFolha)}</strong></td>
              </tr>
            </tbody>
          </table>

          {valido && (
            <>
              <div style={styles.btnRow}>
                <button style={styles.btnPrimary}
                        onClick={salvarComoPapel}>
                  + Cadastrar como papel novo
                </button>
                {showSaved && <span style={styles.savedHint}>✓ Cadastrado em "Configurações &gt; Papéis"</span>}
              </div>

              <h3 style={{ ...styles.sectionTitle, marginTop: 24 }}>Custo do papel por sacola</h3>
              <p style={styles.helpText}>
                Custo de papel + impressão por sacola para cada modelo da sua linha (sem cola, alça, etc.).
              </p>
              <table className="app-table" style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.thLeft}>Modelo</th>
                    <th style={styles.thLeft}>Dimensões</th>
                    <th style={styles.thRight}>Custo/sacola</th>
                  </tr>
                </thead>
                <tbody>
                  {custosPorModelo.map((m) => (
                    <tr key={m.code}>
                      <td style={styles.tdLabel}>{m.code}</td>
                      <td style={styles.tdLabel}><span style={{ color: palette.inkSoft, fontSize: 12 }}>{m.dim}</span></td>
                      <td style={styles.tdVal}>{fmt(m.custoPapelImp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>
      </div>
    </>
  );
}

// ---------- Configurações ----------

function Settings({ config, onUpdate, onReset }) {
  const [draft, setDraft] = useState(config);
  const dirty = JSON.stringify(draft) !== JSON.stringify(config);

  const save = () => onUpdate(draft);

  const updatePapel = (idx, field, value) => {
    const novosPapeis = [...draft.papeis];
    novosPapeis[idx] = { ...novosPapeis[idx], [field]: value };
    setDraft({ ...draft, papeis: novosPapeis });
  };
  const addPapel = () => {
    const novo = { id: `papel_${Date.now()}`, nome: "Novo papel", folha66: 0, folha64: 0, preco: 0 };
    setDraft({ ...draft, papeis: [...draft.papeis, novo] });
  };
  const removePapel = (idx) => {
    setDraft({ ...draft, papeis: draft.papeis.filter((_, i) => i !== idx) });
  };

  const updateAlca = (idx, field, value) => {
    const novas = [...draft.alcas];
    novas[idx] = { ...novas[idx], [field]: value };
    setDraft({ ...draft, alcas: novas });
  };
  const addAlca = () => {
    setDraft({ ...draft, alcas: [...draft.alcas, { id: `alca_${Date.now()}`, nome: "Nova alça", custo: 0, precoMilheiro: null }] });
  };
  const removeAlca = (idx) => {
    setDraft({ ...draft, alcas: draft.alcas.filter((_, i) => i !== idx) });
  };

  const updateModelo = (idx, field, value) => {
    const novos = [...draft.modelos];
    novos[idx] = { ...novos[idx], [field]: value };
    setDraft({ ...draft, modelos: novos });
  };
  const addModelo = () => {
    setDraft({ ...draft, modelos: [...draft.modelos, { code: "Novo modelo", dim: "", sacolasPorFolha: 1, usaFolha64: false, markupProprio: null, tiragemMinChapa: null }] });
  };
  const removeModelo = (idx) => {
    setDraft({ ...draft, modelos: draft.modelos.filter((_, i) => i !== idx) });
  };

  const updateLaminacao = (modelCode, value) => {
    setDraft({ ...draft, laminacao: { ...draft.laminacao, [modelCode]: value === "" ? null : Number(value) } });
  };

  return (
    <div style={styles.settingsWrap}>
      <div style={styles.actionsBar}>
        {dirty && <span style={styles.dirty}>● Alterações não salvas</span>}
        <button style={styles.btnGhost} onClick={onReset}>Restaurar padrão</button>
        <button style={styles.btnPrimary} onClick={save} disabled={!dirty}>Salvar</button>
      </div>

      {/* Constantes globais */}
      <details style={styles.det} open>
        <summary style={styles.detSummary}>Constantes de custo</summary>
        <div style={styles.detBody}>
          <NumberRow label="Impressão (R$ por folha impressa)" value={draft.impressaoPorFolha}
                     onChange={(v) => setDraft({ ...draft, impressaoPorFolha: v })} step="0.01" />
          <NumberRow label="Cola hotmelt (R$ por sacola)" value={draft.colaPorSacola}
                     onChange={(v) => setDraft({ ...draft, colaPorSacola: v })} step="0.01" />
          <NumberRow label="Verniz (R$ por sacola)" value={draft.vernizPorSacola}
                     onChange={(v) => setDraft({ ...draft, vernizPorSacola: v })} step="0.01" />
          <NumberRow label="Ilhós — custo unitário (R$)" value={draft.ilhosPorUnidade}
                     onChange={(v) => setDraft({ ...draft, ilhosPorUnidade: v })} step="0.01" />
          <NumberRow label="Ilhoses por sacola (qtd)" value={draft.ilhosPorSacola}
                     onChange={(v) => setDraft({ ...draft, ilhosPorSacola: v })} step="1" />
          <NumberRow label="Chapa offset — custo unitário (R$)" value={draft.custoChapaUnitario}
                     onChange={(v) => setDraft({ ...draft, custoChapaUnitario: v })} step="1" />
          <NumberRow label="Tarifa de frete (R$/kg) — usada na Cotação de papel" value={draft.tarifaFrete}
                     onChange={(v) => setDraft({ ...draft, tarifaFrete: v })} step="0.01" />
          <NumberRow label="Pintura plástico (R$ por cor por lado)" value={draft.pinturaPorCorPorLado}
                     onChange={(v) => setDraft({ ...draft, pinturaPorCorPorLado: v })} step="0.01" />
          <NumberRow label="Markup padrão (multiplicador)" value={draft.markupPadrao}
                     onChange={(v) => setDraft({ ...draft, markupPadrao: v })} step="0.1" />
          <p style={styles.helpText}>
            <strong>Chapa offset</strong>: o sistema cobra 1 chapa por cor da embalagem,
            amortizada pela tiragem. A 1ª chapa (1 cor) está sempre inclusa no processo.
          </p>
        </div>
      </details>

      {/* Papéis */}
      <details style={styles.det}>
        <summary style={styles.detSummary}>Papéis ({draft.papeis.length})</summary>
        <div style={styles.detBody}>
          <p style={styles.helpText}>
            Cada papel tem 2 preços: <strong>folha 66×96cm</strong> (padrão) e <strong>folha 64×88cm</strong> (aproveitamento). O sistema usa automaticamente uma ou outra conforme o modelo (definido em "Modelos de sacola").
          </p>
          <table style={styles.editTable}>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Folha 66 (R$)</th>
                <th>Folha 64 (R$)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {draft.papeis.map((p, i) => (
                <tr key={p.id}>
                  <td><input style={styles.input} value={p.nome}
                             onChange={(e) => updatePapel(i, "nome", e.target.value)} /></td>
                  <td><input type="number" step="0.01" style={styles.input}
                             value={p.folha66 ?? p.preco ?? 0}
                             onChange={(e) => {
                               const v = Number(e.target.value);
                               const novos = [...draft.papeis];
                               novos[i] = { ...novos[i], folha66: v, preco: v };
                               setDraft({ ...draft, papeis: novos });
                             }} /></td>
                  <td><input type="number" step="0.01" style={styles.input}
                             value={p.folha64 ?? 0}
                             onChange={(e) => updatePapel(i, "folha64", Number(e.target.value))} /></td>
                  <td><button style={styles.btnDel} onClick={() => removePapel(i)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button style={styles.btnGhost} onClick={addPapel}>+ Adicionar papel</button>
        </div>
      </details>

      {/* Alças */}
      <details style={styles.det}>
        <summary style={styles.detSummary}>Alças ({draft.alcas.length})</summary>
        <div style={styles.detBody}>
          <p style={styles.helpText}>
            Cada sacola usa <strong>{ALCAS_POR_SACOLA} alças</strong>. Cadastre o <strong>preço do milheiro</strong> (R$ por mil unidades, com frete) e o sistema calcula o custo por sacola automaticamente. Se preferir, use a coluna "Custo manual" para cravar um valor fixo (ex: alças sem cotação atualizada).
          </p>
          <table style={styles.editTable}>
            <thead>
              <tr>
                <th style={styles.thLeft}>Nome</th>
                <th style={styles.thRight}>Preço milheiro (R$)</th>
                <th style={styles.thRight}>Custo por sacola</th>
                <th style={styles.thRight}>Custo manual (R$)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {draft.alcas.map((a, i) => {
                const custoEfetivo = custoAlcaPorSacola(a);
                const usaMilheiro = a.precoMilheiro != null && a.precoMilheiro > 0;
                return (
                  <tr key={a.id}>
                    <td><input style={styles.input} value={a.nome}
                               onChange={(e) => updateAlca(i, "nome", e.target.value)} /></td>
                    <td>
                      <input type="number" step="0.01" style={styles.input}
                             value={a.precoMilheiro ?? ""}
                             placeholder="—"
                             onChange={(e) => updateAlca(i, "precoMilheiro",
                               e.target.value === "" ? null : Number(e.target.value))} />
                    </td>
                    <td style={{ ...styles.tdVal, ...(usaMilheiro ? { color: palette.accent, fontWeight: 600 } : { color: palette.inkSoft }) }}>
                      {fmt(custoEfetivo)}
                      <div style={styles.tdHint}>
                        {usaMilheiro ? "derivado do milheiro" : "do custo manual"}
                      </div>
                    </td>
                    <td>
                      <input type="number" step="0.01" style={{ ...styles.input, opacity: usaMilheiro ? 0.4 : 1 }}
                             value={a.custo}
                             title={usaMilheiro ? "Ignorado quando milheiro está preenchido" : ""}
                             onChange={(e) => updateAlca(i, "custo", Number(e.target.value))} />
                    </td>
                    <td><button style={styles.btnDel} onClick={() => removeAlca(i)}>×</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <button style={styles.btnGhost} onClick={addAlca}>+ Adicionar alça</button>
        </div>
      </details>

      {/* Modelos */}
      <details style={styles.det}>
        <summary style={styles.detSummary}>Modelos de sacola ({draft.modelos.length})</summary>
        <div style={styles.detBody}>
          <p style={styles.helpText}>
            <strong>Sacolas/folha</strong>: quantas sacolas saem de uma folha (SP 3007 = 3, SM 1008 = 1, SAT 05 = 0.5 = precisa de 2 folhas).<br />
            <strong>Folha 64</strong>: marque se o modelo usa a folha 64×88 (aproveitamento) em vez da padrão 66×96.<br />
            <strong>Markup próprio</strong>: substitui o markup padrão só para esse modelo. Deixe vazio pra usar o padrão. Ex: SAT 05 e SAT 06 usam 2.4 (em vez de 3x) pra não assustar o cliente.<br />
            <strong>Tiragem mín. chapa</strong>: trava a amortização da chapa num mínimo de unidades. Ex: SP 9001 com 500 significa que, mesmo em pedidos de 1.000, 5.000 un, a chapa é amortizada só em 500. Garante preço mínimo em modelos pequenos. Deixe vazio pra diluir normal.
          </p>
          <table style={styles.editTable}>
            <thead>
              <tr>
                <th>Código</th>
                <th>Dimensões</th>
                <th>Sacolas/folha</th>
                <th>Folha 64</th>
                <th>Markup próprio</th>
                <th>Tiragem mín. chapa</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {draft.modelos.map((m, i) => (
                <tr key={i}>
                  <td><input style={styles.input} value={m.code}
                             onChange={(e) => updateModelo(i, "code", e.target.value)} /></td>
                  <td><input style={styles.input} value={m.dim}
                             onChange={(e) => updateModelo(i, "dim", e.target.value)} /></td>
                  <td><input type="number" step="0.5" style={styles.input}
                             value={m.sacolasPorFolha ?? 1}
                             onChange={(e) => updateModelo(i, "sacolasPorFolha", Number(e.target.value) || 1)} /></td>
                  <td style={{ textAlign: "center" }}>
                    <input type="checkbox"
                           checked={!!m.usaFolha64}
                           onChange={(e) => updateModelo(i, "usaFolha64", e.target.checked)} />
                  </td>
                  <td><input type="number" step="0.1" style={styles.input}
                             placeholder="(padrão)"
                             value={m.markupProprio ?? ""}
                             onChange={(e) => updateModelo(i, "markupProprio", e.target.value === "" ? null : Number(e.target.value))} /></td>
                  <td><input type="number" step="50" style={styles.input}
                             placeholder="(sem trava)"
                             value={m.tiragemMinChapa ?? ""}
                             onChange={(e) => updateModelo(i, "tiragemMinChapa", e.target.value === "" ? null : Number(e.target.value))} /></td>
                  <td><button style={styles.btnDel} onClick={() => removeModelo(i)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button style={styles.btnGhost} onClick={addModelo}>+ Adicionar modelo</button>
        </div>
      </details>

      {/* Laminação */}
      <details style={styles.det}>
        <summary style={styles.detSummary}>Laminação por modelo</summary>
        <div style={styles.detBody}>
          <p style={styles.helpText}>Custo unitário de laminação fosca ou brilhosa, conforme tabela atual. Deixe vazio nos modelos que não produzem laminação.</p>
          <table style={styles.editTable}>
            <thead><tr><th>Modelo</th><th>Custo (R$)</th></tr></thead>
            <tbody>
              {draft.modelos.map((m) => (
                <tr key={m.code}>
                  <td>{m.code}</td>
                  <td>
                    <input type="number" step="0.01" style={styles.input}
                           value={draft.laminacao[m.code] ?? ""}
                           placeholder="—"
                           onChange={(e) => updateLaminacao(m.code, e.target.value)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {/* Modelos de plástico */}
      <details style={styles.det}>
        <summary style={styles.detSummary}>Modelos de plástico ({draft.plasticCategorias.reduce((sum, c) => sum + c.modelos.length, 0)})</summary>
        <div style={styles.detBody}>
          <p style={styles.helpText}>
            Edite preços dos modelos de plástico por faixa de quantidade. Modelos sem preço mostram "—" (preencha para usar na calculadora).
          </p>
          {draft.plasticCategorias.map((cat, catIdx) => (
            <details key={cat.id} style={styles.detInner}>
              <summary style={styles.detSummaryInner}>
                {cat.nome} ({cat.modelos.length})
                {cat.pinturaApenasUmLado && <span style={styles.tagWarn}> · 1 lado</span>}
              </summary>
              <div style={styles.detInnerBody}>
                <table style={styles.editTable}>
                  <thead>
                    <tr>
                      <th style={styles.thLeft}>Código</th>
                      <th style={styles.thLeft}>Dimensões</th>
                      {cat.faixas.map((f, i) => (
                        <th key={i} style={styles.thRight}>{f.label}</th>
                      ))}
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cat.modelos.map((m, mIdx) => (
                      <tr key={mIdx}>
                        <td>
                          <input style={styles.input} value={m.code}
                                 onChange={(e) => {
                                   const novas = [...draft.plasticCategorias];
                                   novas[catIdx].modelos[mIdx] = { ...m, code: e.target.value };
                                   setDraft({ ...draft, plasticCategorias: novas });
                                 }} />
                        </td>
                        <td>
                          <input style={styles.input} value={m.dim}
                                 onChange={(e) => {
                                   const novas = [...draft.plasticCategorias];
                                   novas[catIdx].modelos[mIdx] = { ...m, dim: e.target.value };
                                   setDraft({ ...draft, plasticCategorias: novas });
                                 }} />
                        </td>
                        {cat.faixas.map((_, fIdx) => (
                          <td key={fIdx}>
                            <input type="number" step="0.01" style={styles.input}
                                   value={m.precos[fIdx] ?? ""}
                                   placeholder="—"
                                   onChange={(e) => {
                                     const novas = [...draft.plasticCategorias];
                                     const novosPrecos = [...m.precos];
                                     novosPrecos[fIdx] = e.target.value === "" ? null : Number(e.target.value);
                                     novas[catIdx].modelos[mIdx] = { ...m, precos: novosPrecos };
                                     setDraft({ ...draft, plasticCategorias: novas });
                                   }} />
                          </td>
                        ))}
                        <td>
                          <button style={styles.btnDel}
                                  onClick={() => {
                                    const novas = [...draft.plasticCategorias];
                                    novas[catIdx].modelos = novas[catIdx].modelos.filter((_, i) => i !== mIdx);
                                    setDraft({ ...draft, plasticCategorias: novas });
                                  }}>×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button style={styles.btnGhost}
                        onClick={() => {
                          const novas = [...draft.plasticCategorias];
                          novas[catIdx].modelos = [
                            ...novas[catIdx].modelos,
                            { code: "Novo", dim: "", precos: cat.faixas.map(() => null) }
                          ];
                          setDraft({ ...draft, plasticCategorias: novas });
                        }}>
                  + Adicionar modelo nesta categoria
                </button>

                {/* Cores e observações desta categoria */}
                <div style={styles.coresEditBox}>
                  <Field label="Cores disponíveis (separadas por vírgula)">
                    <input type="text" style={styles.input}
                           value={(cat.cores || []).join(", ")}
                           onChange={(e) => {
                             const novas = [...draft.plasticCategorias];
                             const lista = e.target.value.split(",").map(s => s.trim()).filter(s => s);
                             novas[catIdx] = { ...cat, cores: lista };
                             setDraft({ ...draft, plasticCategorias: novas });
                           }} />
                  </Field>
                  <Field label="Observações (uma por linha)">
                    <textarea style={{ ...styles.input, minHeight: 60, fontFamily: "inherit", resize: "vertical" }}
                              value={(cat.observacoes || []).join("\n")}
                              onChange={(e) => {
                                const novas = [...draft.plasticCategorias];
                                const lista = e.target.value.split("\n").map(s => s.trim()).filter(s => s);
                                novas[catIdx] = { ...cat, observacoes: lista };
                                setDraft({ ...draft, plasticCategorias: novas });
                              }} />
                  </Field>
                </div>
              </div>
            </details>
          ))}
        </div>
      </details>

      {/* Hot stamping */}
      <details style={styles.det}>
        <summary style={styles.detSummary}>Hot stamping — chapa e filme</summary>
        <div style={styles.detBody}>
          <p style={styles.helpText}>
            <strong>Chapa (Nova Clicheria, zinco 3,0mm)</strong>: soma 0,5cm de borda em cada lado da arte (total +1cm em cada dimensão) e arredonda a área final para cima. Fórmula calibrada com base em 11 cotações reais — sempre igual ou levemente acima do fornecedor (nunca abaixo, pra proteger sua margem).
          </p>
          <table style={styles.editTable}>
            <thead><tr><th>Faixa de área (cm²)</th><th>Preço (R$)</th><th>Por cm² (R$)</th></tr></thead>
            <tbody>
              {draft.hotChapaFaixas.map((f, i) => (
                <tr key={i}>
                  <td>{f.ate ? `Até ${f.ate}` : "Acima de 100"}</td>
                  <td>
                    <input type="number" step="1" style={styles.input}
                           value={f.preco ?? ""}
                           disabled={f.ate === null}
                           onChange={(e) => {
                             const novas = [...draft.hotChapaFaixas];
                             novas[i] = { ...novas[i], preco: e.target.value === "" ? null : Number(e.target.value) };
                             setDraft({ ...draft, hotChapaFaixas: novas });
                           }} />
                  </td>
                  <td>
                    <input type="number" step="0.01" style={styles.input}
                           value={f.porCm2 ?? ""}
                           disabled={f.ate !== null}
                           onChange={(e) => {
                             const novas = [...draft.hotChapaFaixas];
                             novas[i] = { ...novas[i], porCm2: e.target.value === "" ? null : Number(e.target.value) };
                             setDraft({ ...draft, hotChapaFaixas: novas });
                           }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <NumberRow label="Frete por chapa (R$) — cobrado pela clicheria de fora"
                     value={draft.hotChapaFrete ?? 0} step="1"
                     onChange={(v) => setDraft({ ...draft, hotChapaFrete: v })} />

          <div style={{ padding: "12px 14px", background: palette.accentSoft, borderRadius: 8, margin: "14px 0" }}>
            <p style={{ ...styles.helpText, margin: 0, marginBottom: 8 }}>
              <strong>Markup do hot stamping</strong>: multiplicador aplicado sobre o custo total do hot stamping (chapa + filme). Cobre mão de obra pra operar a prensa, energia consumida, montagem e lucro. Padrão <strong>1,5x</strong> — ajuste pra mais se quiser mais margem ou pra 1,0x pra repassar só o custo (sem lucro).
            </p>
            <NumberRow label="Markup do hot stamping (ex: 1.5 = cobra 50% a mais que o custo)"
                       value={draft.hotStampMarkup ?? 1.5} step="0.1"
                       onChange={(v) => setDraft({ ...draft, hotStampMarkup: v })} />
          </div>

          <p style={styles.helpText} >
            <strong>Filme</strong>: cada batida da máquina consome uma faixa de <strong>largura da bobina × altura da arte</strong> (não apenas a área da arte — a largura da bobina toda é desperdiçada em cada batida). Cada sacola tem 2 batidas (dois lados). Use "Aproveitamento da sobra" para reduzir esse desperdício se a sobra da bobina for reaproveitada em outros pedidos.
          </p>
          <NumberRow label="Largura da bobina (mm)" value={draft.hotFilme.largura_mm} step="1"
                     onChange={(v) => setDraft({ ...draft, hotFilme: { ...draft.hotFilme, largura_mm: v } })} />
          <NumberRow label="Comprimento da bobina (m)" value={draft.hotFilme.comprimento_m} step="1"
                     onChange={(v) => setDraft({ ...draft, hotFilme: { ...draft.hotFilme, comprimento_m: v } })} />
          <NumberRow label="Preço total da bobina com IPI (R$)" value={draft.hotFilme.preco_total} step="0.01"
                     onChange={(v) => setDraft({ ...draft, hotFilme: { ...draft.hotFilme, preco_total: v } })} />
          <NumberRow label="Margem de sobra/perda (decimal — ex: 0.08 = 8%)" value={draft.hotFilme.margem_sobra} step="0.01"
                     onChange={(v) => setDraft({ ...draft, hotFilme: { ...draft.hotFilme, margem_sobra: v } })} />
          <NumberRow label="Aproveitamento da sobra (decimal — 0 = pior caso, 0.30 = 30% reaproveitado)"
                     value={draft.hotFilme.aproveitamento_sobra || 0} step="0.05"
                     onChange={(v) => setDraft({ ...draft, hotFilme: { ...draft.hotFilme, aproveitamento_sobra: Math.max(0, Math.min(1, v)) } })} />
        </div>
      </details>
    </div>
  );
}

// ---------- Componentes auxiliares ----------

function Field({ label, children, small }) {
  return (
    <div style={small ? styles.fieldSmall : styles.field}>
      <label style={styles.label}>{label}</label>
      {children}
    </div>
  );
}

function CheckRow({ checked, onChange, label, hint, small }) {
  return (
    <div style={small ? styles.checkRowSmall : styles.checkRow}>
      <label style={styles.checkLabel}>
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
      {hint && <small style={styles.hint}>{hint}</small>}
    </div>
  );
}

function NumberRow({ label, value, onChange, step }) {
  return (
    <div style={styles.numberRow}>
      <label style={styles.numberLabel}>{label}</label>
      <input type="number" step={step || "0.01"} style={styles.input}
             value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

// =====================================================================
// ESTILOS
// =====================================================================

const palette = {
  paper: "#F5ECE2",       // creme quente
  card: "#FFFAF5",        // branco suave
  ink: "#2A1517",         // vinho-tinta profundo
  inkSoft: "#5C3D3F",     // cinza-vinho suave
  rule: "#E5D5D0",        // bege-rosado
  accent: "#8B111C",      // vinho da marca (Flor de Maria)
  accentSoft: "#F0DCDE",  // vinho lavado
  accentDeep: "#5A0A11",  // vinho profundo (caixas de destaque)
  good: "#6B7A4F",        // verde oliva harmônico
  warn: "#B05B0F",
  err: "#8B1A1F",
};

const globalCSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&display=swap');
* { box-sizing: border-box; }
html, body { margin: 0; -webkit-text-size-adjust: 100%; }
body { margin: 0; overflow-x: hidden; }
input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
input[type="number"] { -moz-appearance: textfield; }
input[type="range"] { accent-color: ${palette.accent}; }
button { font-family: inherit; cursor: pointer; }
button:disabled { cursor: not-allowed; opacity: 0.4; }
details summary { cursor: pointer; user-select: none; }
details summary::-webkit-details-marker { display: none; }
details summary:before {
  content: "▸"; display: inline-block; margin-right: 0.5em;
  transition: transform 0.15s; color: ${palette.accent};
}
details[open] summary:before { transform: rotate(90deg); }

/* --- RESPONSIVO: MOBILE (até 700px) --- */
@media (max-width: 700px) {
  /* Header compacto */
  .app-header-inner { padding: 0 16px !important; }
  .app-title { font-size: 20px !important; }
  .app-subtitle { font-size: 12px !important; }
  .app-logo { width: 42px !important; height: 42px !important; }

  /* === MAIN edge-to-edge: cards ocupam a tela toda, sem margem lateral === */
  .app-main { padding: 0 !important; }
  .app-card {
    padding: 18px 16px !important;
    border-left: none !important;
    border-right: none !important;
    border-radius: 0 !important;
  }
  .app-calc-grid { grid-template-columns: 1fr !important; gap: 0 !important; }

  /* Rodapé com padding */
  .app-footer { padding: 16px !important; margin: 24px 0 0 !important; }

  /* Nav horizontal com scroll */
  .app-nav {
    overflow-x: auto; -webkit-overflow-scrolling: touch;
    flex-wrap: nowrap !important; justify-content: flex-start !important;
    gap: 4px !important; padding-bottom: 4px;
  }
  .app-nav button {
    flex-shrink: 0; font-size: 13px !important; padding: 8px 12px !important;
  }

  /* Tabelas compactas */
  .app-table { font-size: 13px !important; }
  .app-table td, .app-table th { padding: 7px 6px !important; }

  /* Comparador de tiragens: fonte menor, padding apertado */
  .comparador-tiragens { padding: 14px 14px !important; }
  .comparador-tiragens table { font-size: 12px !important; }
  .comparador-tiragens th, .comparador-tiragens td {
    padding: 6px 4px !important; white-space: nowrap;
  }

  /* Modal do orçamento */
  .orc-modal-form { grid-template-columns: repeat(2, 1fr) !important; }
  .orc-modal-preview { padding: 16px !important; font-size: 10px !important; }
  .orc-modal-topbar { flex-wrap: wrap; gap: 8px !important; padding: 12px 16px !important; }
  .orc-modal-topbar button { font-size: 12px !important; padding: 8px 12px !important; }

  /* Buscar modelo: tabela mais compacta */
  .finder-table { font-size: 12px !important; }
  .finder-table th, .finder-table td { padding: 6px 4px !important; }
}

/* --- RESPONSIVO: CELULAR BEM PEQUENO (até 400px) --- */
@media (max-width: 400px) {
  .app-title { font-size: 18px !important; }
  .app-card { padding: 14px 12px !important; }
  .comparador-tiragens { padding: 12px 10px !important; }
  .orc-modal-form { grid-template-columns: 1fr !important; }
  .orc-modal-preview { padding: 10px !important; font-size: 9px !important; }
}
`;

const styles = {
  loading: { padding: 60, textAlign: "center", fontFamily: "serif", color: palette.inkSoft },
  app: {
    fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
    background: palette.paper,
    color: palette.ink,
    minHeight: "100vh",
    padding: 0,
    backgroundImage: "radial-gradient(circle at 20% 30%, rgba(139, 17, 28, 0.04) 0%, transparent 50%), radial-gradient(circle at 80% 100%, rgba(90, 10, 17, 0.03) 0%, transparent 50%)",
  },
  header: {
    background: palette.accent,
    color: "white",
    padding: "24px 0",
    marginBottom: 32,
    boxShadow: `0 1px 0 ${palette.accentDeep}`,
  },
  headerInner: {
    maxWidth: 1100, margin: "0 auto", padding: "0 24px",
    display: "flex", justifyContent: "space-between", alignItems: "center",
    flexWrap: "wrap", gap: 16,
  },
  headerBrand: {
    display: "flex", alignItems: "center", gap: 16,
  },
  logo: {
    width: 56, height: 56, display: "block",
    filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.1))",
  },
  title: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: 30, fontWeight: 600, margin: 0,
    letterSpacing: "-0.01em", color: "white",
    fontVariationSettings: "'opsz' 96",
    lineHeight: 1.1,
  },
  subtitle: {
    margin: "4px 0 0", color: "rgba(255,255,255,0.75)", fontSize: 13,
  },
  nav: { display: "flex", gap: 0, flexWrap: "wrap" },
  navBtn: {
    padding: "8px 16px",
    border: "1px solid rgba(255,255,255,0.3)",
    background: "transparent", color: "rgba(255,255,255,0.85)",
    fontSize: 13, fontWeight: 500, borderRadius: 0,
    transition: "all 0.15s",
    marginLeft: -1,
  },
  navBtnActive: {
    background: "white", color: palette.accent,
    borderColor: "white", fontWeight: 600,
  },
  main: { maxWidth: 1100, margin: "0 auto", padding: "0 16px" },
  footer: {
    maxWidth: 1100, margin: "32px auto 0", padding: "16px",
    fontSize: 12, color: palette.inkSoft, textAlign: "center",
    borderTop: `1px solid ${palette.rule}`,
  },
  calcGrid: {
    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 24,
  },
  card: {
    background: palette.card, border: `1px solid ${palette.rule}`,
    padding: 24,
  },
  resultCard: {
    position: "sticky", top: 16,
    alignSelf: "start",
  },
  cardTitle: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: 22, fontWeight: 600, margin: "0 0 16px",
    fontVariationSettings: "'opsz' 96",
  },
  sectionTitle: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: 14, fontWeight: 600, margin: "24px 0 12px",
    textTransform: "uppercase", letterSpacing: "0.08em",
    color: palette.accent, fontVariationSettings: "'opsz' 14",
  },
  field: { marginBottom: 14 },
  fieldSmall: { marginBottom: 8 },
  label: {
    display: "block", fontSize: 12, fontWeight: 500,
    color: palette.inkSoft, marginBottom: 4, letterSpacing: "0.02em",
  },
  input: {
    width: "100%", padding: "8px 10px",
    border: `1px solid ${palette.rule}`, background: "white",
    fontFamily: "inherit", fontSize: 14, color: palette.ink,
    borderRadius: 0, outline: "none",
  },
  hint: { display: "block", fontSize: 11, color: palette.inkSoft, marginTop: 4 },
  warn: { fontSize: 12, color: palette.warn, margin: "4px 0 12px" },
  error: { color: palette.err, fontSize: 14 },
  checkRow: {
    display: "flex", flexDirection: "column", gap: 2,
    padding: "8px 0", borderBottom: `1px dashed ${palette.rule}`,
  },
  checkRowSmall: {
    display: "flex", flexDirection: "column", gap: 2, padding: "4px 0",
  },
  checkLabel: {
    display: "flex", alignItems: "center", gap: 8,
    fontSize: 14, cursor: "pointer",
  },
  subBox: {
    padding: 12, marginTop: 8, marginLeft: 24,
    border: `1px solid ${palette.rule}`, background: palette.paper,
  },
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 },
  slider: { width: "100%" },
  subtle: { color: palette.inkSoft, fontSize: 13, margin: "4px 0 16px" },
  table: {
    width: "100%", borderCollapse: "collapse", fontSize: 13,
    marginBottom: 8,
  },
  tdLabel: {
    padding: "8px 8px 8px 0", borderBottom: `1px solid ${palette.rule}`,
    color: palette.ink, verticalAlign: "top",
  },
  tdHint: { fontSize: 11, color: palette.inkSoft, marginTop: 2 },
  tdVal: {
    padding: "8px 0 8px 8px", borderBottom: `1px solid ${palette.rule}`,
    textAlign: "right", color: palette.ink, fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  trTotal: { background: palette.accentSoft },
  priceBox: {
    marginTop: 16, padding: 20,
    background: palette.accentDeep, color: palette.paper, textAlign: "center",
  },
  priceLabel: {
    fontSize: 12, textTransform: "uppercase", letterSpacing: "0.1em",
    opacity: 0.7, marginBottom: 4,
  },
  priceValue: {
    fontFamily: "'Fraunces', Georgia, serif",
    fontSize: 36, fontWeight: 600, fontVariantNumeric: "tabular-nums",
    fontVariationSettings: "'opsz' 96",
  },
  priceTotal: { marginTop: 12, fontSize: 14, opacity: 0.9 },
  priceProfit: { marginTop: 4, fontSize: 12, opacity: 0.7, color: "#E8C4A0" },
  disclaimer: { fontSize: 11, color: palette.inkSoft, marginTop: 16, lineHeight: 1.5 },
  // quotation
  quotWrap: { maxWidth: 1100, margin: "0 auto" },
  quotIntro: { marginBottom: 24 },
  quotGrid: {
    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: 24,
  },
  subTabs: {
    display: "flex", gap: 0, marginBottom: 24,
    borderBottom: `1px solid ${palette.rule}`,
  },
  subTabBtn: {
    padding: "10px 20px",
    border: "none",
    borderBottom: "2px solid transparent",
    background: "transparent", color: palette.inkSoft,
    fontFamily: "inherit", fontSize: 14, fontWeight: 500,
    cursor: "pointer", marginBottom: -1,
    transition: "all 0.15s",
  },
  subTabBtnActive: {
    color: palette.accent,
    borderBottom: `2px solid ${palette.accent}`,
    fontWeight: 600,
  },
  btnRow: {
    display: "flex", alignItems: "center", gap: 12, marginTop: 16,
    flexWrap: "wrap",
  },
  savedHint: { fontSize: 12, color: palette.good },
  thLeft: {
    textAlign: "left", padding: "8px 8px 8px 0",
    borderBottom: `1px solid ${palette.rule}`,
    fontSize: 11, fontWeight: 600, color: palette.inkSoft,
    textTransform: "uppercase", letterSpacing: "0.05em",
  },
  thRight: {
    textAlign: "right", padding: "8px 0 8px 8px",
    borderBottom: `1px solid ${palette.rule}`,
    fontSize: 11, fontWeight: 600, color: palette.inkSoft,
    textTransform: "uppercase", letterSpacing: "0.05em",
  },
  // settings
  settingsWrap: { maxWidth: 800, margin: "0 auto" },
  actionsBar: {
    display: "flex", justifyContent: "flex-end", alignItems: "center",
    gap: 12, marginBottom: 16, paddingBottom: 16,
    borderBottom: `1px solid ${palette.rule}`,
  },
  dirty: { fontSize: 12, color: palette.warn, marginRight: "auto" },
  btnPrimary: {
    background: palette.accent, color: "white", border: "none",
    padding: "8px 20px", fontSize: 14, fontWeight: 500,
  },
  btnGhost: {
    background: "transparent", color: palette.ink,
    border: `1px solid ${palette.rule}`, padding: "8px 16px",
    fontSize: 13,
  },
  btnDel: {
    background: "transparent", color: palette.err, border: "none",
    fontSize: 18, padding: "0 8px", lineHeight: 1,
  },
  det: {
    background: palette.card, border: `1px solid ${palette.rule}`,
    marginBottom: 12,
  },
  detSummary: {
    padding: 14, fontWeight: 600,
    fontFamily: "'Fraunces', Georgia, serif", fontSize: 16,
    fontVariationSettings: "'opsz' 24",
  },
  detBody: {
    padding: "0 14px 14px", borderTop: `1px solid ${palette.rule}`,
  },
  detInner: {
    background: palette.paper, border: `1px solid ${palette.rule}`,
    marginTop: 8,
  },
  detSummaryInner: {
    padding: 10, fontSize: 13, fontWeight: 500, color: palette.ink,
  },
  detInnerBody: {
    padding: 10, borderTop: `1px solid ${palette.rule}`,
    background: palette.card,
    overflowX: "auto",
  },
  tagWarn: {
    fontSize: 11, color: palette.warn,
  },
  // cores disponíveis
  coresWrap: {
    marginTop: 12,
    border: `1px solid ${palette.rule}`,
    background: palette.paper,
  },
  coresToggle: {
    width: "100%", padding: "8px 12px", textAlign: "left",
    background: "transparent", border: "none",
    fontFamily: "inherit", fontSize: 12, color: palette.accent,
    fontWeight: 500, cursor: "pointer",
  },
  coresBox: {
    padding: "0 12px 12px",
    borderTop: `1px solid ${palette.rule}`,
  },
  coresLabel: {
    fontSize: 11, fontWeight: 600, color: palette.inkSoft,
    textTransform: "uppercase", letterSpacing: "0.05em",
    marginTop: 8, marginBottom: 6,
  },
  coresList: {
    display: "flex", flexWrap: "wrap", gap: 4,
  },
  corChip: {
    background: "white", border: `1px solid ${palette.rule}`,
    padding: "2px 8px", fontSize: 11, color: palette.ink,
  },
  obsList: {
    margin: 0, paddingLeft: 16, fontSize: 11.5,
    color: palette.ink, lineHeight: 1.5,
  },
  obsItem: { marginBottom: 4 },
  coresEditBox: {
    marginTop: 12, padding: 12, background: palette.paper,
    border: `1px solid ${palette.rule}`,
  },
  helpText: { fontSize: 12, color: palette.inkSoft, lineHeight: 1.5, margin: "12px 0" },
  numberRow: {
    display: "grid", gridTemplateColumns: "1fr 140px", gap: 12,
    alignItems: "center", padding: "8px 0",
    borderBottom: `1px dashed ${palette.rule}`,
  },
  numberLabel: { fontSize: 13, color: palette.ink },
  editTable: {
    width: "100%", borderCollapse: "collapse", fontSize: 13,
    margin: "8px 0",
  },
};

// Apply table th styles via styled object too (since editTable th)
Object.assign(styles, {});

export default App;
