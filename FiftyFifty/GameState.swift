import Foundation

enum CardCount: Int, CaseIterable, Identifiable, Hashable {
    case two = 2
    case four = 4
    case eight = 8
    case sixteen = 16

    var id: Int { rawValue }
    var pointsForWin: Int { rawValue - 1 }
}

struct GameCard: Identifiable, Equatable {
    let id: Int
    let isWinningCard: Bool
    var isRevealed: Bool
}

enum GamePhase: Equatable {
    case choosing
    case roundWon
    case gameOver
}

struct GameState: Equatable {
    private(set) var cardCount: CardCount
    private(set) var cards: [GameCard]
    private(set) var score: Int
    private(set) var phase: GamePhase
    private(set) var selectedCardID: Int?

    init(cardCount: CardCount = .two) {
        self.cardCount = cardCount
        self.cards = []
        self.score = 0
        self.phase = .choosing
        self.selectedCardID = nil
        dealRound()
    }

    mutating func selectCard(id: Int) {
        guard phase == .choosing,
              let selectedIndex = cards.firstIndex(where: { $0.id == id }) else {
            return
        }

        selectedCardID = id
        for index in cards.indices {
            cards[index].isRevealed = true
        }

        if cards[selectedIndex].isWinningCard {
            score += cardCount.pointsForWin
            phase = .roundWon
        } else {
            phase = .gameOver
        }
    }

    mutating func nextRound() {
        guard phase == .roundWon else { return }
        phase = .choosing
        selectedCardID = nil
        dealRound()
    }

    private mutating func dealRound() {
        let winningIndex = Int.random(in: 0..<cardCount.rawValue)
        cards = (0..<cardCount.rawValue).map { index in
            GameCard(id: index, isWinningCard: index == winningIndex, isRevealed: false)
        }
    }
}
