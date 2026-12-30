import king from '../../static/king.jpg'
import { dates, today, shift } from '../../components/shoubian-extend/days.js'
export function makeDemo() {
  const end = shift(today()),
    stock = {}
  dates(end, 7).forEach((d, i) => {
    stock[d] = {
      left: [3, 2, 1, 3, 1, 2, 0][i],
      original: i !== 2,
      price: [32800, 38800, 35800, 36800, 30800, 33800, 36800][i],
    }
  })
  return {
    name: '沐光湖景大床房',
    pic: king,
    order: {
      id: 'S6172',
      no: '508',
      type: 'daily',
      rooms: 1,
      checkedIn: true,
      paid: true,
      allowUnassigned: false,
      deposit: 20000,
      end,
      checkout: '12:00',
    },
    stock,
  }
}
