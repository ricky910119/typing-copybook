/* 隨機暖身用的材料：words 是最常用的英文字，numberLines 是數字與符號的句子樣板。
   樣板裡的 {d} 是 2–9，{n2} {n3} {n4} 是兩到四位數，{price} 金額，{big} 帶千分位的數字，{pct} 百分比，
   {date} 日期，{day} 日，{month} 月份名稱，{year} 年份，{time} 時間。每次練習都會換成不同的數字。 */
window.CONTENT = window.CONTENT || {};
CONTENT.words = (
  "the and that have for not with you this but his from they say her she will one all would there their what out about " +
  "who get which when make can like time just him know take people into year your good some could them see other than then " +
  "now look only come its over think also back after use two how our work first well way even new want because any these " +
  "give day most find here thing many tell very need may feel high each much seem ask late group again turn own leave call " +
  "world life hand part child eye place week case point number home water room mother area money story fact month lot right " +
  "study book job word business issue side kind head house service friend father power hour game line end member law car " +
  "city name team minute idea body parent face level office door health person art history party result change morning " +
  "reason research girl moment air teacher force keep let begin help talk start show hear play run move live believe hold " +
  "bring happen write provide sit stand lose pay meet include continue set learn lead understand watch follow stop create " +
  "speak read allow add spend grow open walk win offer remember love consider appear buy wait serve send expect build stay " +
  "fall cut reach remain small large next early young important few public same able great little long old different big " +
  "sure better best free full clear easy strong simple quick real short light around between under never always often " +
  "together without during before through where while both such down off still every another last though enough later " +
  "almost already across behind beside toward quite rather perhaps maybe today tomorrow night evening summer winter spring " +
  "family school student company system program question answer problem plan market price food table paper music picture " +
  "window street garden river mountain ocean island bridge station ticket letter email phone screen keyboard finger " +
  "simple correct exact steady careful ready busy happy quiet bright fresh warm cold green blue white black yellow"
).split(" ").filter(function (w, i, a) { return w && a.indexOf(w) === i; });
CONTENT.numberLines = [
  "Invoice {n4} is due on {date}.",
  "Total: ${price} ({pct}% off).",
  "Room {n3} is on floor {d}.",
  "Call ext. {n4} before {time}.",
  "The meeting starts at {time} on {month} {day}.",
  "Order #{n4}: {d} items, ${price}.",
  "{n2} + {n2} = ? Check it twice.",
  "Flight {n3} departs at {time}.",
  "Sales rose {pct}% to ${big} in {year}.",
  "Page {n3}, line {n2}, column {d}.",
  "Bus {n3} leaves every {n2} minutes.",
  "Add {d} cups of water and {n2} grams of sugar.",
  "Version {d}.{n2}.{d} was released on {date}.",
  "Score: {n2}/100 (top {pct}%).",
  "Gate {n2} closes at {time}.",
  "Budget: ${big}; spent so far: ${price}.",
  "Step {d}: enter code {n4}-{n4}.",
  "Width {n3} px, height {n3} px, ratio {d}:{d}.",
  "It was {n2} degrees at {time}.",
  "Chapter {d} covers pages {n2}-{n3}.",
  "Ticket {n4}: row {n2}, seat {d}.",
  "Rate: {d}.{n2}% per year for {d} years.",
  "Deadline: {month} {day}, {year}.",
  "Batch {n4} passed {pct}% of the tests."
];
