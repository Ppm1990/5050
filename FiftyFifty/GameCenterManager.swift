import Combine
import GameKit
import UIKit

final class GameCenterManager: NSObject, ObservableObject {
    @Published private(set) var isAuthenticated = false
    @Published private(set) var statusMessage = "Game Center wird verbunden …"

    private let leaderboardID = "50_50_highscore"

    func authenticate() {
        GKLocalPlayer.local.authenticateHandler = { [weak self] viewController, error in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if let viewController = viewController {
                    self.statusMessage = "Game Center-Anmeldung erforderlich"
                    self.present(viewController)
                    return
                }
                if let error = error {
                    self.isAuthenticated = false
                    self.statusMessage = "Game Center nicht verfügbar: \(error.localizedDescription)"
                    return
                }
                self.isAuthenticated = GKLocalPlayer.local.isAuthenticated
                self.statusMessage = self.isAuthenticated ? "Game Center verbunden" : "Game Center nicht verbunden"
            }
        }
    }

    func submit(score: Int) {
        guard isAuthenticated else {
            statusMessage = "Highscore lokal gespeichert; Game Center ist nicht verbunden."
            return
        }
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [leaderboardID]) { [weak self] error in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if let error = error {
                    self.statusMessage = "Game-Center-Highscore nicht übertragen: \(error.localizedDescription)"
                } else {
                    self.statusMessage = "Highscore an Game Center übertragen."
                }
            }
        }
    }

    func showLeaderboard() {
        guard isAuthenticated else {
            authenticate()
            return
        }
        let viewController = GKGameCenterViewController(state: .leaderboards)
        viewController.gameCenterDelegate = self
        viewController.leaderboardIdentifier = leaderboardID
        present(viewController)
    }

    private func present(_ viewController: UIViewController) {
        guard let presenter = topViewController() else {
            statusMessage = "Game Center kann momentan nicht geöffnet werden."
            return
        }
        presenter.present(viewController, animated: true)
    }

    private func topViewController() -> UIViewController? {
        guard let windowScene = UIApplication.shared.connectedScenes
            .compactMap({ $0 as? UIWindowScene })
            .first(where: { $0.activationState == .foregroundActive }),
              let rootViewController = windowScene.windows.first(where: { $0.isKeyWindow })?.rootViewController else {
            return nil
        }
        var topViewController = rootViewController
        while let presentedViewController = topViewController.presentedViewController {
            topViewController = presentedViewController
        }
        return topViewController
    }
}

extension GameCenterManager: GKGameCenterControllerDelegate {
    func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}
