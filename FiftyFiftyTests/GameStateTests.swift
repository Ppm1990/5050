import XCTest
@testable import FiftyFifty

final class GameStateTests: XCTestCase {
    func testDefaultRoundHasTwoCardsAndOneWinner() {
        let game = GameState()

        XCTAssertEqual(game.cards.count, 2)
        XCTAssertEqual(game.cards.filter { $0.isWinningCard }.count, 1)
        XCTAssertEqual(game.score, 0)
        XCTAssertEqual(game.phase, .choosing)
    }

    func testWinningCardAwardsCardCountMinusOnePoints() throws {
        var game = GameState(cardCount: .four)
        let winningCard = try XCTUnwrap(game.cards.first { $0.isWinningCard })

        game.selectCard(id: winningCard.id)

        XCTAssertEqual(game.score, 3)
        XCTAssertEqual(game.phase, .roundWon)
        XCTAssertTrue(game.cards.allSatisfy { $0.isRevealed })
    }

    func testNieteEndsRunWithoutPoints() throws {
        var game = GameState(cardCount: .eight)
        let losingCard = try XCTUnwrap(game.cards.first { !$0.isWinningCard })

        game.selectCard(id: losingCard.id)

        XCTAssertEqual(game.score, 0)
        XCTAssertEqual(game.phase, .gameOver)
    }

    func testNextRoundKeepsScoreAndDealsFreshCards() throws {
        var game = GameState(cardCount: .two)
        let winningCard = try XCTUnwrap(game.cards.first { $0.isWinningCard })
        game.selectCard(id: winningCard.id)

        game.nextRound()

        XCTAssertEqual(game.score, 1)
        XCTAssertEqual(game.phase, .choosing)
        XCTAssertNil(game.selectedCardID)
        XCTAssertEqual(game.cards.count, 2)
        XCTAssertTrue(game.cards.allSatisfy { !$0.isRevealed })
    }

    func testCardCountDeterminesPoints() {
        XCTAssertEqual(CardCount.two.pointsForWin, 1)
        XCTAssertEqual(CardCount.four.pointsForWin, 3)
        XCTAssertEqual(CardCount.eight.pointsForWin, 7)
        XCTAssertEqual(CardCount.sixteen.pointsForWin, 15)
    }
}
