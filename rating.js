const fs = require('fs').promises;
const path = require('path');

async function loadData() {
  const contents = await fs.readFile(path.join(__dirname, '.', 'MOCK_DATA.json'), 'utf8')
  return JSON.parse(contents)
}

async function main() {
  try {
    const data = await loadData()
    rating_of_users = ratingCalc(data)
    console.log(rating_of_users)

  } catch (err) {
    console.error(err)
  }
}

function ratingCalc(data) {
    try {
        usersRating = []
        userScores = []

        avg_score = 0
        standard_deviation = 0

        for (i = 0; i < data.length; i++) {
            score = (data[i].easy * 200) + (data[i].medium * 500) + (data[i].hard * 1000) - (data[i].wa_count * 100)
            userScores.push(score)
            avg_score += score
        }

        avg_score /= data.length

        for (i = 0; i < data.length; i++) {
            score = (data[i].easy * 200) + (data[i].medium * 500) + (data[i].hard * 1000) - (data[i].wa_count * 100)
            standard_deviation += ((score - avg_score) * (score - avg_score))
        }

        standard_deviation /= (data.length - 1)

        standard_deviation = standard_deviation ** (0.5)

        weight = 0.7
        k = 50

        for (i = 0; i < data.length; i++) {
            user = data[i]
            score = (data[i].easy * 200) + (data[i].medium * 500) + (data[i].hard * 1000) - (data[i].wa_count * 100)

            z_score = (score - avg_score) / standard_deviation

            if (user.past_average == 0) {
                E_past = 0
            } else {
                E_past = (user.past_average - avg_score) / standard_deviation
            }

            E_peers = 0

            for (j = 0; j < data.length; j++) {
                if (j == i) {
                    continue
                }

                E_peers += (1 / (1 + (10 ** ((userScores[j] - score)/400))))
            }

            E_peers /= (data.length - 1)

            E_expected = (weight * E_past) + ((1 - weight) * E_peers)

            rating_change = k * (z_score - E_expected)

            usersRating.push({
                "user_id" : user.user_id,
                "rating_change" : rating_change,
                "rawScore" : score,
            })

        }

        return usersRating
        
    } catch (err) {
        console.error(err)
    }
}

main()