import Combine
import Foundation

final class GameViewModel: ObservableObject {
    @Published private(set) var game: GameState
    @Published var cardCount: CardCount
    @Published private(set) var highScore: Int

    let gameCenter: GameCenterManager
    private let defaults: UserDefaults
    private static let highScoreKey = "50_50.highScore"

    init(gameCenter: GameCenterManager = GameCenterManager(), defaults: UserDefaults = .standard) {
        self.gameCenter = gameCenter
        self.defaults = defaults
        self.cardCount = .two
        self.game = GameState(cardCount: .two)
        self.highScore = defaults.integer(forKey: Self.highScoreKey)
    }

    func selectCard(id: Int) {
        guard game.phase == .choosing else { return }
        game.selectCard(id: id)
        updateHighScore()
        if game.phase == .gameOver {
            gameCenter.submit(score: game.score)
        }
    }

    func nextRound() {
        game.nextRound()
    }

    func startNewGame(cardCount: CardCount? = nil) {
        if let cardCount = cardCount {
            self.cardCount = cardCount
        }
        game = GameState(cardCount: self.cardCount)
    }

    private func updateHighScore() {
        guard game.score > highScore else { return }
        highScore = game.score
        defaults.set(highScore, forKey: Self.highScoreKey)
    }
}
