import SwiftUI

struct ContentView: View {
    @StateObject private var viewModel = GameViewModel()

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 18) {
                    scoreHeader
                    cardCountPicker
                    statusText
                    cardGrid
                    actionView
                    GameCenterStatusView(gameCenter: viewModel.gameCenter)
                }
                .padding()
            }
            .navigationTitle("50:50")
            .onAppear {
                viewModel.gameCenter.authenticate()
            }
        }
    }

    private var scoreHeader: some View {
        HStack {
            VStack(alignment: .leading) {
                Text("Punkte")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Text("\(viewModel.game.score)")
                    .font(.largeTitle.bold())
            }
            Spacer()
            VStack(alignment: .trailing) {
                Text("Highscore")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Text("\(viewModel.highScore)")
                    .font(.title2.bold())
            }
        }
    }

    private var cardCountPicker: some View {
        Picker("Karten pro Runde", selection: $viewModel.cardCount) {
            ForEach(CardCount.allCases) { cardCount in
                Text("\(cardCount.rawValue)").tag(cardCount)
            }
        }
        .pickerStyle(.segmented)
        .onChange(of: viewModel.cardCount) { newValue in
            viewModel.startNewGame(cardCount: newValue)
        }
    }

    private var statusText: some View {
        Text(message)
            .font(.headline)
            .multilineTextAlignment(.center)
            .frame(maxWidth: .infinity)
    }

    private var message: String {
        switch viewModel.game.phase {
        case .choosing:
            return "Wähle eine Karte. Gewinn: +\(viewModel.game.cardCount.pointsForWin) Punkte"
        case .roundWon:
            return "Richtig! +\(viewModel.game.cardCount.pointsForWin) Punkte"
        case .gameOver:
            return "Niete! Endstand: \(viewModel.game.score) Punkte"
        }
    }

    private var cardGrid: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 72), spacing: 12)], spacing: 12) {
            ForEach(viewModel.game.cards) { card in
                Button {
                    viewModel.selectCard(id: card.id)
                } label: {
                    CardView(card: card)
                }
                .buttonStyle(.plain)
                .disabled(viewModel.game.phase != .choosing)
            }
        }
    }

    @ViewBuilder
    private var actionView: some View {
        switch viewModel.game.phase {
        case .choosing:
            Text("Eine Karte gewinnt, alle anderen beenden den Durchlauf.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
        case .roundWon:
            Button("Nächste Runde") {
                viewModel.nextRound()
            }
            .buttonStyle(.borderedProminent)
        case .gameOver:
            Button("Neues Spiel") {
                viewModel.startNewGame()
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

private struct GameCenterStatusView: View {
    @ObservedObject var gameCenter: GameCenterManager

    var body: some View {
        VStack(spacing: 8) {
            Text(gameCenter.statusMessage)
                .font(.caption)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
            Button("Game-Center-Leaderboard") {
                gameCenter.showLeaderboard()
            }
            .font(.caption)
        }
    }
}

private struct CardView: View {
    let card: GameCard

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 14)
                .fill(backgroundColor)
                .shadow(radius: 2)
            Text(symbol)
                .font(.system(size: 32, weight: .bold, design: .rounded))
                .foregroundStyle(.white)
        }
        .frame(height: 96)
        .accessibilityLabel(accessibilityText)
    }

    private var backgroundColor: Color {
        guard card.isRevealed else { return .blue }
        return card.isWinningCard ? .green : .red
    }

    private var symbol: String {
        guard card.isRevealed else { return "?" }
        return card.isWinningCard ? "✓" : "×"
    }

    private var accessibilityText: String {
        guard card.isRevealed else { return "Verdeckte Karte" }
        return card.isWinningCard ? "Gewinnkarte" : "Niete"
    }
}
